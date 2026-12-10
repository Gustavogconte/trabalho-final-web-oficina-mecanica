import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, MoreThanOrEqual, Repository } from 'typeorm';
import { Agendamento } from '../agendamentos/agendamento.entity';
import { PaginacaoQueryDto } from '../comum/dto/paginacao-query.dto';
import { Orcamento } from '../orcamentos/orcamento.entity';
import {
  OrdemServico,
  StatusOrdemServico,
} from '../ordens-servico/ordem-servico.entity';
import { Usuario } from '../usuarios/usuario.entity';
import { Veiculo } from '../veiculos/veiculo.entity';

// o que o SQLite devolve num GROUP BY: os números podem vir como texto
export type LinhaPorStatus = { status: string; total: number | string };
export type LinhaOrcamentos = LinhaPorStatus & {
  valor: number | string | null;
};

// OS que ainda dependem do mecânico (aguardando aprovação depende do cliente)
export const STATUS_NA_FILA: StatusOrdemServico[] = [
  'aberta',
  'em_diagnostico',
  'aprovada',
  'em_execucao',
];

// só leitura: junta números de vários assuntos, sem alterar nada
@Injectable()
export class RelatoriosRepository {
  constructor(
    @InjectRepository(OrdemServico)
    private readonly ordens: Repository<OrdemServico>,
    @InjectRepository(Orcamento)
    private readonly orcamentos: Repository<Orcamento>,
    @InjectRepository(Agendamento)
    private readonly agendamentos: Repository<Agendamento>,
    @InjectRepository(Veiculo)
    private readonly veiculos: Repository<Veiculo>,
    @InjectRepository(Usuario)
    private readonly usuarios: Repository<Usuario>,
  ) {}

  // sem mecanicoId conta a oficina inteira; com ele, só as OS daquele mecânico
  ordensPorStatus(mecanicoId?: number) {
    const consulta = this.ordens
      .createQueryBuilder('os')
      .select('os.status', 'status')
      .addSelect('COUNT(*)', 'total')
      .groupBy('os.status');
    if (mecanicoId) {
      consulta.where('os.mecanicoId = :mecanicoId', { mecanicoId });
    }
    return consulta.getRawMany<LinhaPorStatus>();
  }

  orcamentosPorStatus(mecanicoId?: number) {
    const consulta = this.orcamentos
      .createQueryBuilder('orc')
      .innerJoin('orc.ordemServico', 'os')
      .select('orc.status', 'status')
      .addSelect('COUNT(*)', 'total')
      .addSelect('SUM(orc.valorTotal)', 'valor')
      .groupBy('orc.status');
    if (mecanicoId) {
      consulta.where('os.mecanicoId = :mecanicoId', { mecanicoId });
    }
    return consulta.getRawMany<LinhaOrcamentos>();
  }

  agendamentosPorStatus() {
    return this.agendamentos
      .createQueryBuilder('a')
      .select('a.status', 'status')
      .addSelect('COUNT(*)', 'total')
      .groupBy('a.status')
      .getRawMany<LinhaPorStatus>();
  }

  concluidasDesde(inicio: Date, mecanicoId?: number) {
    return this.ordens.count({
      where: {
        status: 'concluida',
        concluidaEm: MoreThanOrEqual(inicio),
        ...(mecanicoId ? { mecanicoId } : {}),
      },
    });
  }

  contarUsuarios(papel: 'cliente' | 'mecanico') {
    return this.usuarios.count({ where: { papel } });
  }

  // veículos removidos (soft delete) não entram na conta
  contarVeiculos() {
    return this.veiculos.count();
  }

  // uma linha por mecânico, inclusive quem ainda não tem OS (LEFT JOIN)
  desempenhoMecanicos() {
    return this.usuarios
      .createQueryBuilder('u')
      .leftJoin(OrdemServico, 'os', 'os.mecanicoId = u.id')
      .select('u.id', 'id')
      .addSelect('u.nome', 'nome')
      .addSelect('COUNT(os.id)', 'total')
      .addSelect(
        "SUM(CASE WHEN os.status = 'concluida' THEN 1 ELSE 0 END)",
        'concluidas',
      )
      .addSelect(
        'SUM(CASE WHEN os.status IN (:...fila) THEN 1 ELSE 0 END)',
        'emAndamento',
      )
      .setParameter('fila', STATUS_NA_FILA)
      .where("u.papel = 'mecanico'")
      .groupBy('u.id')
      .addGroupBy('u.nome')
      .orderBy('u.nome', 'ASC')
      .getRawMany<{
        id: number;
        nome: string;
        total: number | string;
        concluidas: number | string | null;
        emAndamento: number | string | null;
      }>();
  }

  // próximas OS do mecânico, pela data do agendamento
  filaDoMecanico(mecanicoId: number) {
    return this.ordens.find({
      where: { mecanicoId, status: In(STATUS_NA_FILA) },
      relations: { veiculo: true, agendamento: true },
      withDeleted: true,
      order: { agendamento: { dataHora: 'ASC' } },
      take: 5,
    });
  }

  // clientes com quantos veículos (ativos) e quantos atendimentos (OS) cada um tem
  listarClientes(paginacao: PaginacaoQueryDto) {
    return this.usuarios
      .createQueryBuilder('u')
      .select('u.id', 'id')
      .addSelect('u.nome', 'nome')
      .addSelect('u.email', 'email')
      .addSelect('u.telefone', 'telefone')
      .addSelect('u.criadoEm', 'criadoEm')
      .addSelect(
        (sub) =>
          sub
            .select('COUNT(*)')
            .from(Veiculo, 'v')
            .where('v.clienteId = u.id')
            .andWhere('v.removidoEm IS NULL'),
        'veiculos',
      )
      .addSelect(
        (sub) =>
          sub
            .select('COUNT(*)')
            .from(OrdemServico, 'os')
            .innerJoin(Agendamento, 'a', 'a.id = os.agendamentoId')
            .where('a.clienteId = u.id'),
        'atendimentos',
      )
      .where("u.papel = 'cliente'")
      .orderBy('u.nome', 'ASC')
      .offset((paginacao.pagina - 1) * paginacao.limite)
      .limit(paginacao.limite)
      .getRawMany<{
        id: number;
        nome: string;
        email: string;
        telefone: string | null;
        criadoEm: string;
        veiculos: number | string;
        atendimentos: number | string;
      }>();
  }
}
