import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Veiculo } from '../veiculos/veiculo.entity';
import { Agendamento, StatusAgendamento } from './agendamento.entity';

// status em que o agendamento ainda ocupa o veículo
const STATUS_ATIVOS: StatusAgendamento[] = ['solicitado', 'confirmado'];

@Injectable()
export class AgendamentosRepository {
  constructor(
    @InjectRepository(Agendamento)
    private readonly repositorio: Repository<Agendamento>,
    // o veículo é de outro assunto: o repositório dele vem direto do TypeORM
    @InjectRepository(Veiculo)
    private readonly veiculos: Repository<Veiculo>,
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
}
