import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Like, Repository } from 'typeorm';
import {
  Agendamento,
  StatusAgendamento,
} from '../agendamentos/agendamento.entity';
import {
  OrdemServico,
  StatusOrdemServico,
} from '../ordens-servico/ordem-servico.entity';
import { PaginacaoQueryDto } from '../comum/dto/paginacao-query.dto';
import { ListarVeiculosQueryDto } from './dto/listar-veiculos-query.dto';
import { Veiculo } from './veiculo.entity';

@Injectable()
export class VeiculosRepository {
  constructor(
    @InjectRepository(Veiculo)
    private readonly repositorio: Repository<Veiculo>,
    // agendamentos e OS são de outros assuntos: aqui eles só são lidos
    @InjectRepository(Agendamento)
    private readonly agendamentos: Repository<Agendamento>,
    @InjectRepository(OrdemServico)
    private readonly ordensServico: Repository<OrdemServico>,
  ) {}

  // os removidos ficam de fora, porque o findOne ignora quem tem removidoEm
  buscarPorId(id: number) {
    return this.repositorio.findOne({
      where: { id },
      relations: { cliente: true },
    });
  }

  // withDeleted inclui os removidos, porque a placa continua ocupada depois do soft delete
  buscarPorPlacaInclusiveRemovidos(placa: string) {
    return this.repositorio.findOne({ where: { placa }, withDeleted: true });
  }

  criar(dados: Partial<Veiculo>) {
    return this.repositorio.save(this.repositorio.create(dados));
  }

  // o merge copia para o veículo só os campos que vieram no PATCH
  async atualizar(veiculo: Veiculo, dados: Partial<Veiculo>) {
    await this.repositorio.save(this.repositorio.merge(veiculo, dados));
    return this.buscarPorId(veiculo.id);
  }

  // soft delete: preenche removidoEm e mantém a linha para o histórico
  async remover(id: number) {
    await this.repositorio.softDelete(id);
  }

  contarAgendamentos(veiculoId: number, status: StatusAgendamento[]) {
    return this.agendamentos.countBy({ veiculoId, status: In(status) });
  }

  contarOrdensServico(veiculoId: number, status: StatusOrdemServico[]) {
    return this.ordensServico.countBy({ veiculoId, status: In(status) });
  }

  // o histórico são as OS do veículo, com tudo o que aconteceu em cada uma
  listarHistorico(veiculoId: number, query: PaginacaoQueryDto) {
    return this.ordensServico.findAndCount({
      where: { veiculoId },
      // relations carrega tudo junto na mesma consulta, sem uma consulta por OS
      relations: {
        agendamento: true,
        mecanico: true,
        diagnosticos: true,
        orcamento: { itens: true },
      },
      // a OS mais recente primeiro; dentro dela, diagnósticos e itens na ordem em que foram feitos
      order: {
        criadoEm: 'DESC',
        id: 'DESC',
        diagnosticos: { criadoEm: 'ASC', id: 'ASC' },
        orcamento: { itens: { id: 'ASC' } },
      },
      skip: (query.pagina - 1) * query.limite,
      take: query.limite,
    });
  }

  // clienteId undefined não filtra: é o caso do admin, que vê todos
  listar(query: ListarVeiculosQueryDto, clienteId?: number) {
    // cada objeto da lista é uma condição do OR; a placa é gravada sem hífen
    const where = query.busca
      ? [
          { clienteId, placa: Like(`%${query.busca.replace('-', '')}%`) },
          { clienteId, modelo: Like(`%${query.busca}%`) },
        ]
      : { clienteId };

    return this.repositorio.findAndCount({
      where,
      relations: { cliente: true },
      // do dono vem só o id e o nome
      select: {
        id: true,
        marca: true,
        modelo: true,
        placa: true,
        anoFabricacao: true,
        clienteId: true,
        criadoEm: true,
        atualizadoEm: true,
        cliente: { id: true, nome: true },
      },
      // os cadastrados por último aparecem primeiro
      order: { id: 'DESC' },
      skip: (query.pagina - 1) * query.limite,
      take: query.limite,
    });
  }
}
