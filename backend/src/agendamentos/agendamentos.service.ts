import { Injectable } from '@nestjs/common';
import type { UsuarioLogado } from '../auth/usuario-atual.decorator';
import {
  AgendamentoAtivoException,
  DataNoPassadoException,
  VeiculoNaoEncontradoException,
} from './agendamentos.excecoes';
import { AgendamentosRepository } from './agendamentos.repository';
import { CriarAgendamentoDto } from './dto/criar-agendamento.dto';

@Injectable()
export class AgendamentosService {
  constructor(
    private readonly agendamentosRepository: AgendamentosRepository,
  ) {}

  // RF3: o cliente solicita o agendamento de um veículo seu
  async criar(dto: CriarAgendamentoDto, usuario: UsuarioLogado) {
    // o fuso enviado no texto faz o Date apontar para o instante certo
    const dataHora = new Date(dto.dataHora);
    if (dataHora.getTime() <= Date.now()) {
      throw new DataNoPassadoException();
    }

    const veiculo = await this.agendamentosRepository.buscarVeiculo(
      dto.veiculoId,
    );
    if (!veiculo || veiculo.clienteId !== usuario.id) {
      throw new VeiculoNaoEncontradoException();
    }

    const temAtivo = await this.agendamentosRepository.existeAtivoDoVeiculo(
      veiculo.id,
    );
    if (temAtivo) {
      throw new AgendamentoAtivoException();
    }

    // o status começa como solicitado pelo valor padrão da coluna
    return this.agendamentosRepository.criar({
      veiculoId: veiculo.id,
      clienteId: veiculo.clienteId,
      dataHora,
      tipo: dto.tipo,
      descricao: dto.descricao,
    });
  }
}
