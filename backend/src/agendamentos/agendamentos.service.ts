import { Injectable } from '@nestjs/common';
import type { UsuarioLogado } from '../auth/usuario-atual.decorator';
import { montarPagina } from '../comum/paginacao';
import { Agendamento } from './agendamento.entity';
import {
  AgendamentoAtivoException,
  AgendamentoNaoEncontradoException,
  ConfirmacaoSomenteAdminException,
  DataNoPassadoException,
  MecanicoInvalidoException,
  MecanicoObrigatorioException,
  OrdemServicoEmAndamentoException,
  TransicaoInvalidaException,
  VeiculoNaoEncontradoException,
} from './agendamentos.excecoes';
import { AgendamentosRepository } from './agendamentos.repository';
import { AtualizarStatusAgendamentoDto } from './dto/atualizar-status-agendamento.dto';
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

// o mês do calendário, no mesmo fuso: do dia 1 até o dia 1 do mês seguinte
function intervaloDoMes(mesPedido: string) {
  const [ano, mes] = mesPedido.split('-').map(Number);
  return {
    inicio: new Date(ano, mes - 1, 1),
    fim: new Date(ano, mes, 1),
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
        periodo: query.data
          ? intervaloDoDia(query.data)
          : query.mes
            ? intervaloDoMes(query.mes)
            : undefined,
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

  // RF4: o admin confirma ou cancela; o cliente cancela o próprio pedido
  async atualizarStatus(
    id: number,
    dto: AtualizarStatusAgendamentoDto,
    usuario: UsuarioLogado,
  ) {
    // passa pela mesma checagem de dono do detalhe: de outro cliente é 404
    const agendamento = await this.detalhar(id, usuario);

    if (dto.status === 'confirmado') {
      await this.confirmar(agendamento, dto, usuario);
    } else {
      await this.cancelar(agendamento, dto, usuario);
    }

    return this.detalhar(id, usuario);
  }

  private async confirmar(
    agendamento: Agendamento,
    dto: AtualizarStatusAgendamentoDto,
    usuario: UsuarioLogado,
  ) {
    if (usuario.papel !== 'admin') {
      throw new ConfirmacaoSomenteAdminException();
    }
    if (agendamento.status !== 'solicitado') {
      throw new TransicaoInvalidaException(agendamento.status, 'confirmar');
    }
    if (!dto.mecanicoId) {
      throw new MecanicoObrigatorioException();
    }

    const mecanico = await this.agendamentosRepository.buscarMecanico(
      dto.mecanicoId,
    );
    if (!mecanico) {
      throw new MecanicoInvalidoException();
    }

    await this.agendamentosRepository.confirmar(
      agendamento,
      mecanico.id,
      dto.observacao,
    );
  }

  // cliente: só enquanto está solicitado.
  // admin: solicitado, ou confirmado com a OS ainda aberta (a OS é cancelada junto)
  private async cancelar(
    agendamento: Agendamento,
    dto: AtualizarStatusAgendamentoDto,
    usuario: UsuarioLogado,
  ) {
    const admin = usuario.papel === 'admin';

    if (agendamento.status === 'solicitado') {
      // a observação é do administrador: a enviada pelo cliente não é gravada
      await this.agendamentosRepository.cancelar(
        agendamento.id,
        admin ? dto.observacao : undefined,
      );
      return;
    }

    if (agendamento.status !== 'confirmado' || !admin) {
      throw new TransicaoInvalidaException(agendamento.status, 'cancelar');
    }

    const { ordemServico } = agendamento;
    if (!ordemServico || ordemServico.status !== 'aberta') {
      throw new OrdemServicoEmAndamentoException();
    }

    await this.agendamentosRepository.cancelarComOrdemServico(
      agendamento.id,
      ordemServico.id,
      dto.observacao,
    );
  }
}
