import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  And,
  DataSource,
  In,
  LessThan,
  MoreThanOrEqual,
  Repository,
} from 'typeorm';
import { PaginacaoQueryDto } from '../comum/dto/paginacao-query.dto';
import { OrdemServico } from '../ordens-servico/ordem-servico.entity';
import { Usuario } from '../usuarios/usuario.entity';
import { Veiculo } from '../veiculos/veiculo.entity';
import { Agendamento, StatusAgendamento } from './agendamento.entity';

// status em que o agendamento ainda ocupa o veículo
const STATUS_ATIVOS: StatusAgendamento[] = ['solicitado', 'confirmado'];

// filtros da lista já prontos para a consulta; campo undefined não filtra
export type FiltrosAgendamento = {
  clienteId?: number;
  status?: StatusAgendamento;
  periodo?: { inicio: Date; fim: Date };
};

@Injectable()
export class AgendamentosRepository {
  constructor(
    @InjectRepository(Agendamento)
    private readonly repositorio: Repository<Agendamento>,
    // veículo e usuário são de outros assuntos: os repositórios vêm direto do TypeORM
    @InjectRepository(Veiculo)
    private readonly veiculos: Repository<Veiculo>,
    @InjectRepository(Usuario)
    private readonly usuarios: Repository<Usuario>,
    // abre as transações das escritas que precisam acontecer juntas
    private readonly dataSource: DataSource,
  ) {}

  // veículo removido (soft delete) fica de fora da busca automaticamente
  buscarVeiculo(id: number) {
    return this.veiculos.findOneBy({ id });
  }

  existeAtivoDoVeiculo(veiculoId: number) {
    return this.repositorio.existsBy({ veiculoId, status: In(STATUS_ATIVOS) });
  }

  async criar(dados: Partial<Agendamento>) {
    const agendamento = await this.repositorio.save(
      this.repositorio.create(dados),
    );
    // busca de novo para devolver também as colunas com valor padrão
    return this.repositorio.findOneByOrFail({ id: agendamento.id });
  }

  // findAndCount devolve a página e o total; relations traz veículo e cliente
  // na mesma consulta, sem uma busca extra para cada agendamento (N+1)
  listar(filtros: FiltrosAgendamento, paginacao: PaginacaoQueryDto) {
    const { periodo } = filtros;
    return this.repositorio.findAndCount({
      where: {
        clienteId: filtros.clienteId,
        status: filtros.status,
        dataHora: periodo
          ? And(MoreThanOrEqual(periodo.inicio), LessThan(periodo.fim))
          : undefined,
      },
      relations: { veiculo: true, cliente: true },
      // o agendamento antigo continua mostrando o veículo que já foi removido
      withDeleted: true,
      order: { dataHora: 'DESC', id: 'DESC' },
      skip: (paginacao.pagina - 1) * paginacao.limite,
      take: paginacao.limite,
    });
  }

  buscarPorId(id: number) {
    return this.repositorio.findOne({
      where: { id },
      relations: {
        veiculo: true,
        cliente: true,
        ordemServico: { mecanico: true },
      },
      withDeleted: true,
    });
  }

  // só encontra o usuário se o papel dele for mecanico
  // só mecânico ativo recebe OS nova
  buscarMecanico(id: number) {
    return this.usuarios.findOneBy({ id, papel: 'mecanico', ativo: true });
  }

  // confirma e cria a OS aberta na mesma transação:
  // se uma das escritas falhar, nenhuma das duas fica gravada
  confirmar(agendamento: Agendamento, mecanicoId: number, observacao?: string) {
    return this.dataSource.transaction(async (manager) => {
      await manager.update(Agendamento, agendamento.id, {
        status: 'confirmado',
        observacao,
      });
      await manager.insert(OrdemServico, {
        agendamentoId: agendamento.id,
        veiculoId: agendamento.veiculoId,
        mecanicoId,
        status: 'aberta',
      });
    });
  }

  cancelar(id: number, observacao?: string) {
    return this.repositorio.update(id, { status: 'cancelado', observacao });
  }

  // agendamento confirmado: a OS ainda aberta é cancelada junto, na mesma transação
  cancelarComOrdemServico(
    id: number,
    ordemServicoId: number,
    observacao?: string,
  ) {
    return this.dataSource.transaction(async (manager) => {
      await manager.update(Agendamento, id, {
        status: 'cancelado',
        observacao,
      });
      await manager.update(OrdemServico, ordemServicoId, {
        status: 'cancelada',
      });
    });
  }
}
