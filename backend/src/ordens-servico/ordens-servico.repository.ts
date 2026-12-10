import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  DataSource,
  DeepPartial,
  FindOptionsWhere,
  In,
  Repository,
} from 'typeorm';
import {
  Agendamento,
  StatusAgendamento,
} from '../agendamentos/agendamento.entity';
import { Diagnostico } from './diagnostico.entity';
import { FotoDiagnostico } from './foto-diagnostico.entity';
import { ListarOrdensServicoQueryDto } from './dto/listar-ordens-servico-query.dto';
import { OrdemServico, StatusOrdemServico } from './ordem-servico.entity';

// quem filtra a lista: o mecânico pelas OS dele, o cliente pelos veículos dele
export type FiltroOrdensServico = { mecanicoId?: number; clienteId?: number };

@Injectable()
export class OrdensServicoRepository {
  constructor(
    @InjectRepository(OrdemServico)
    private readonly repositorio: Repository<OrdemServico>,
    @InjectRepository(Diagnostico)
    private readonly diagnosticos: Repository<Diagnostico>,
    @InjectRepository(FotoDiagnostico)
    private readonly fotos: Repository<FotoDiagnostico>,
    // o agendamento é de outro assunto: aqui ele só acompanha o status da OS
    @InjectRepository(Agendamento)
    private readonly agendamentos: Repository<Agendamento>,
    private readonly dataSource: DataSource,
  ) {}

  // withDeleted mantém o veículo removido na OS, porque ela faz parte do histórico
  buscarPorId(id: number) {
    return this.repositorio.findOne({
      where: { id },
      // veiculo.cliente traz o dono do carro (a senha fica fora: select: false)
      relations: {
        veiculo: { cliente: true },
        agendamento: true,
        mecanico: true,
        // as fotos vêm sem os bytes (select: false): só id, para montar o link
        diagnosticos: { fotos: true },
        orcamento: { itens: true },
      },
      // diagnósticos e itens na ordem em que foram feitos
      order: {
        diagnosticos: { criadoEm: 'ASC', id: 'ASC', fotos: { id: 'ASC' } },
        orcamento: { itens: { id: 'ASC' } },
      },
      withDeleted: true,
    });
  }

  listar(query: ListarOrdensServicoQueryDto, filtro: FiltroOrdensServico) {
    // só entra no where o que tiver valor: o admin não tem filtro nenhum
    const where: FindOptionsWhere<OrdemServico> = {};
    if (query.status) {
      where.status = query.status;
    }
    if (filtro.mecanicoId) {
      where.mecanicoId = filtro.mecanicoId;
    }
    if (filtro.clienteId) {
      where.veiculo = { clienteId: filtro.clienteId };
    }

    return this.repositorio.findAndCount({
      where,
      // relations carrega tudo junto na mesma consulta, sem uma consulta por OS
      relations: { veiculo: { cliente: true }, mecanico: true },
      withDeleted: true,
      // as OS mais recentes primeiro
      order: { id: 'DESC' },
      skip: (query.pagina - 1) * query.limite,
      take: query.limite,
    });
  }

  // o diagnóstico e a mudança de status da OS entram juntos, ou nenhum dos dois
  registrarDiagnostico(
    ordemServicoId: number,
    // DeepPartial: as fotos chegam sem id, o save grava junto (cascade insert)
    dados: DeepPartial<Diagnostico>,
    novoStatus: StatusOrdemServico,
  ) {
    return this.dataSource.transaction(async (manager) => {
      const atualizacao = await manager
        .withRepository(this.repositorio)
        .update(
          { id: ordemServicoId, status: In(['aberta', 'em_diagnostico']) },
          { status: novoStatus },
        );
      if (!atualizacao.affected) {
        return null;
      }
      const diagnosticos = manager.withRepository(this.diagnosticos);
      return diagnosticos.save(
        diagnosticos.create({ ...dados, ordemServicoId }),
      );
    });
  }

  // a foto só é achada se pertencer a um diagnóstico desta OS; aqui os bytes vêm junto
  buscarFoto(ordemServicoId: number, fotoId: number) {
    return this.fotos.findOne({
      where: { id: fotoId, diagnostico: { ordemServicoId } },
      select: { id: true, tipo: true, dados: true },
    });
  }

  // a OS e o agendamento dela mudam juntos, ou nenhum dos dois muda
  mudarStatus(
    ordem: OrdemServico,
    dados: Partial<OrdemServico>,
    statusAgendamento?: StatusAgendamento,
    statusEsperados: StatusOrdemServico[] = [ordem.status],
  ) {
    return this.dataSource.transaction(async (manager) => {
      const atualizacao = await manager
        .withRepository(this.repositorio)
        .update({ id: ordem.id, status: In(statusEsperados) }, dados);
      if (!atualizacao.affected) {
        return false;
      }
      if (statusAgendamento) {
        await manager
          .withRepository(this.agendamentos)
          .update(ordem.agendamentoId, { status: statusAgendamento });
      }
      return true;
    });
  }
}
