import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, DeepPartial, FindOptionsWhere, Repository } from 'typeorm';
import {
  Agendamento,
  StatusAgendamento,
} from '../agendamentos/agendamento.entity';
import {
  OrdemServico,
  StatusOrdemServico,
} from '../ordens-servico/ordem-servico.entity';
import { ListarOrcamentosQueryDto } from './dto/listar-orcamentos-query.dto';
import { Orcamento } from './orcamento.entity';

class FalhaAtualizacaoConcorrente extends Error {}

// quem filtra a lista: o mecânico pelas OS dele, o cliente pelos veículos dele
export type FiltroOrcamentos =
  | { mecanicoId: number; clienteId?: never }
  | { clienteId: number; mecanicoId?: never }
  | Record<string, never>;

@Injectable()
export class OrcamentosRepository {
  constructor(
    @InjectRepository(Orcamento)
    private readonly repositorio: Repository<Orcamento>,
    // a OS é de outro assunto: aqui ela é lida e acompanha o orçamento
    @InjectRepository(OrdemServico)
    private readonly ordensServico: Repository<OrdemServico>,
    // o agendamento é cancelado junto quando o cliente rejeita o orçamento
    @InjectRepository(Agendamento)
    private readonly agendamentos: Repository<Agendamento>,
    private readonly dataSource: DataSource,
  ) {}

  // withDeleted mantém o veículo removido, porque o orçamento faz parte do histórico
  buscarPorId(id: number) {
    return this.repositorio.findOne({
      where: { id },
      relations: { itens: true, ordemServico: { veiculo: true } },
      order: { itens: { id: 'ASC' } },
      withDeleted: true,
    });
  }

  // diagnósticos e orçamento entram para conferir se a OS pode receber o orçamento
  buscarOrdemServico(id: number) {
    return this.ordensServico.findOne({
      where: { id },
      relations: { diagnosticos: true, orcamento: true },
    });
  }

  listar(query: ListarOrcamentosQueryDto, filtro: FiltroOrcamentos) {
    // só entra no where o que tiver valor: o admin não tem filtro nenhum
    const where: FindOptionsWhere<Orcamento> = {};
    if (query.status) {
      where.status = query.status;
    }
    if ('mecanicoId' in filtro) {
      where.ordemServico = { mecanicoId: filtro.mecanicoId };
    }
    if ('clienteId' in filtro) {
      where.ordemServico = { veiculo: { clienteId: filtro.clienteId } };
    }

    return this.repositorio.findAndCount({
      where,
      // relations carrega tudo junto na mesma consulta, sem uma consulta por orçamento
      relations: { ordemServico: { veiculo: true } },
      withDeleted: true,
      // os orçamentos mais recentes primeiro
      order: { id: 'DESC' },
      skip: (query.pagina - 1) * query.limite,
      take: query.limite,
    });
  }

  // o orçamento, os itens (pelo cascade) e o novo status da OS entram juntos, ou nada entra
  async criar(
    dados: DeepPartial<Orcamento>,
    statusOrdemServico: StatusOrdemServico,
  ) {
    const id = await this.dataSource.transaction(async (manager) => {
      const atualizacao = await manager
        .withRepository(this.ordensServico)
        .update(
          { id: dados.ordemServicoId as number, status: 'em_diagnostico' },
          { status: statusOrdemServico },
        );
      if (!atualizacao.affected) {
        return null;
      }
      const orcamentos = manager.withRepository(this.repositorio);
      const novo = await orcamentos.save(orcamentos.create(dados));
      return novo.id;
    });
    return id === null ? null : this.buscarPorId(id);
  }

  // a resposta, o novo status da OS e o do agendamento mudam juntos, ou nada muda
  async responder(
    orcamento: Orcamento,
    dados: Partial<Orcamento>,
    statusOrdemServico: StatusOrdemServico,
    statusAgendamento?: StatusAgendamento,
  ) {
    let respondido: boolean;
    try {
      respondido = await this.dataSource.transaction(async (manager) => {
        const atualizacaoOrcamento = await manager
          .withRepository(this.repositorio)
          .update({ id: orcamento.id, status: 'pendente' }, dados);
        if (!atualizacaoOrcamento.affected) {
          return false;
        }
        const atualizacaoOrdem = await manager
          .withRepository(this.ordensServico)
          .update(
            { id: orcamento.ordemServicoId, status: 'aguardando_aprovacao' },
            { status: statusOrdemServico },
          );
        if (!atualizacaoOrdem.affected) {
          throw new FalhaAtualizacaoConcorrente();
        }
        if (statusAgendamento) {
          await manager
            .withRepository(this.agendamentos)
            .update(orcamento.ordemServico.agendamentoId, {
              status: statusAgendamento,
            });
        }
        return true;
      });
    } catch (erro) {
      if (!(erro instanceof FalhaAtualizacaoConcorrente)) {
        throw erro;
      }
      respondido = false;
    }
    return respondido ? this.buscarPorId(orcamento.id) : false;
  }
}
