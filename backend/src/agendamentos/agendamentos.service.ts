import { Injectable } from '@nestjs/common';
import type { UsuarioLogado } from '../auth/usuario-atual.decorator';
import { montarPagina } from '../comum/paginacao';
import {
  AgendamentoAtivoException,
  AgendamentoNaoEncontradoException,
  DataNoPassadoException,
  VeiculoNaoEncontradoException,
} from './agendamentos.excecoes';
import { AgendamentosRepository } from './agendamentos.repository';
import { CriarAgendamentoDto } from './dto/criar-agendamento.dto';
import { ListarAgendamentosQueryDto } from './dto/listar-agendamentos-query.dto';

// o dia do filtro vale no fuso do servidor, o mesmo da oficina:
// da meia-noite do dia pedido até a meia-noite do dia seguinte
function intervaloDoDia(data: string) {
  const [ano, mes, dia] = data.split('-').map(Number);
  return {
    inicio: new Date(ano, mes - 1, dia),
    fim: new Date(ano, mes - 1, dia + 1),
  };
}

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

  async listar(query: ListarAgendamentosQueryDto, usuario: UsuarioLogado) {
    const [itens, total] = await this.agendamentosRepository.listar(
      {
        // o cliente vê só os próprios agendamentos; o admin vê todos
        clienteId: usuario.papel === 'cliente' ? usuario.id : undefined,
        status: query.status,
        periodo: query.data ? intervaloDoDia(query.data) : undefined,
      },
      query,
    );
    return montarPagina(itens, total, query);
  }

  async detalhar(id: number, usuario: UsuarioLogado) {
    const agendamento = await this.agendamentosRepository.buscarPorId(id);
    const deOutroCliente =
      usuario.papel === 'cliente' && agendamento?.clienteId !== usuario.id;
    if (!agendamento || deOutroCliente) {
      throw new AgendamentoNaoEncontradoException();
    }
    return agendamento;
  }
}
