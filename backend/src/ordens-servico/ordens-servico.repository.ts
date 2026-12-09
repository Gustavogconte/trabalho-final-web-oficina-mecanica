import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { ListarOrdensServicoQueryDto } from './dto/listar-ordens-servico-query.dto';
import { OrdemServico } from './ordem-servico.entity';

// quem filtra a lista: o mecânico pelas OS dele, o cliente pelos veículos dele
export type FiltroOrdensServico = { mecanicoId?: number; clienteId?: number };

@Injectable()
export class OrdensServicoRepository {
  constructor(
    @InjectRepository(OrdemServico)
    private readonly repositorio: Repository<OrdemServico>,
  ) {}

  // withDeleted mantém o veículo removido na OS, porque ela faz parte do histórico
  buscarPorId(id: number) {
    return this.repositorio.findOne({
      where: { id },
      relations: {
        veiculo: true,
        agendamento: true,
        mecanico: true,
        diagnosticos: true,
        orcamento: { itens: true },
      },
      // diagnósticos e itens na ordem em que foram feitos
      order: {
        diagnosticos: { criadoEm: 'ASC', id: 'ASC' },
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
      relations: { veiculo: true, mecanico: true },
      withDeleted: true,
      // as OS mais recentes primeiro
      order: { id: 'DESC' },
      skip: (query.pagina - 1) * query.limite,
      take: query.limite,
    });
  }
}
