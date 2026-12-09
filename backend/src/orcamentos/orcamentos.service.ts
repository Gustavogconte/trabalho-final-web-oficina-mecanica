import { ForbiddenException, Injectable } from '@nestjs/common';
import type { UsuarioLogado } from '../auth/usuario-atual.decorator';
import { montarPagina } from '../comum/paginacao';
import { OrdemServicoNaoEncontradaException } from '../ordens-servico/ordens-servico.excecoes';
import { CriarOrcamentoDto } from './dto/criar-orcamento.dto';
import { ListarOrcamentosQueryDto } from './dto/listar-orcamentos-query.dto';
import { ResponderOrcamentoDto } from './dto/responder-orcamento.dto';
import {
  DiagnosticoObrigatorioException,
  OrcamentoForaDeHoraException,
  OrcamentoJaCadastradoException,
  OrcamentoJaRespondidoException,
  OrcamentoNaoEncontradoException,
  OrdemServicoNaoAguardaAprovacaoException,
} from './orcamentos.excecoes';
import {
  FiltroOrcamentos,
  OrcamentosRepository,
} from './orcamentos.repository';

@Injectable()
export class OrcamentosService {
  constructor(private readonly orcamentosRepository: OrcamentosRepository) {}

  // RF6: só o mecânico responsável elabora, com a OS em diagnóstico
  async criar(usuario: UsuarioLogado, dto: CriarOrcamentoDto) {
    if (usuario.papel !== 'mecanico') {
      throw new ForbiddenException();
    }
    const ordem = await this.orcamentosRepository.buscarOrdemServico(
      dto.ordemServicoId,
    );
    // a OS de outro mecânico é tratada como se não existisse
    if (!ordem || ordem.mecanicoId !== usuario.id) {
      throw new OrdemServicoNaoEncontradaException();
    }
    if (ordem.orcamento) {
      throw new OrcamentoJaCadastradoException();
    }
    if (ordem.status !== 'em_diagnostico') {
      throw new OrcamentoForaDeHoraException();
    }
    if (ordem.diagnosticos.length === 0) {
      throw new DiagnosticoObrigatorioException();
    }

    // as contas são feitas em centavos inteiros, para não acumular erro de arredondamento
    let totalCentavos = 0;
    const itens = dto.itens.map((item) => {
      const subtotalCentavos =
        item.quantidade * Math.round(item.valorUnitario * 100);
      totalCentavos += subtotalCentavos;
      return { ...item, subtotal: subtotalCentavos / 100 };
    });

    // ao receber o orçamento, a OS passa a esperar a resposta do cliente
    const orcamento = await this.orcamentosRepository.criar(
      {
        ordemServicoId: ordem.id,
        observacao: dto.observacao ?? null,
        valorTotal: totalCentavos / 100,
        itens,
      },
      'aguardando_aprovacao',
    );
    if (!orcamento) {
      const ordemAtualizada =
        await this.orcamentosRepository.buscarOrdemServico(ordem.id);
      if (ordemAtualizada?.orcamento) {
        throw new OrcamentoJaCadastradoException();
      }
      throw new OrcamentoForaDeHoraException();
    }
    return orcamento;
  }

  async listar(usuario: UsuarioLogado, query: ListarOrcamentosQueryDto) {
    // o mecânico vê os das OS dele, o cliente os dos veículos dele e o admin todos
    const filtro: FiltroOrcamentos =
      usuario.papel === 'mecanico'
        ? { mecanicoId: usuario.id }
        : usuario.papel === 'cliente'
          ? { clienteId: usuario.id }
          : {};

    const [itens, total] = await this.orcamentosRepository.listar(
      query,
      filtro,
    );
    return montarPagina(itens, total, query);
  }

  // o dono do veículo, o mecânico responsável e o admin podem ver;
  // para os outros é como se o orçamento não existisse
  async buscar(id: number, usuario: UsuarioLogado) {
    const orcamento = await this.orcamentosRepository.buscarPorId(id);
    if (!orcamento) {
      throw new OrcamentoNaoEncontradoException();
    }

    const ordem = orcamento.ordemServico;
    const temAcesso =
      usuario.papel === 'admin' ||
      (usuario.papel === 'mecanico' && ordem.mecanicoId === usuario.id) ||
      (usuario.papel === 'cliente' && ordem.veiculo.clienteId === usuario.id);
    if (!temAcesso) {
      throw new OrcamentoNaoEncontradoException();
    }
    return orcamento;
  }

  // RF7: só o dono do veículo responde, e uma única vez
  async responder(
    id: number,
    usuario: UsuarioLogado,
    dto: ResponderOrcamentoDto,
  ) {
    if (usuario.papel !== 'cliente') {
      throw new ForbiddenException();
    }
    const orcamento = await this.buscar(id, usuario);
    if (orcamento.status !== 'pendente') {
      throw new OrcamentoJaRespondidoException();
    }
    if (orcamento.ordemServico.status !== 'aguardando_aprovacao') {
      throw new OrdemServicoNaoAguardaAprovacaoException();
    }

    const dados = { status: dto.decisao, respondidoEm: new Date() };
    // aprovado libera a execução; rejeitado cancela a OS e o agendamento
    if (dto.decisao === 'aprovado') {
      const respondeu = await this.orcamentosRepository.responder(
        orcamento,
        dados,
        'aprovada',
      );
      if (!respondeu) {
        await this.validarFalhaResposta(id);
      }
      return respondeu;
    }
    const respondeu = await this.orcamentosRepository.responder(
      orcamento,
      dados,
      'cancelada',
      'cancelado',
    );
    if (!respondeu) {
      await this.validarFalhaResposta(id);
    }
    return respondeu;
  }

  private async validarFalhaResposta(id: number): Promise<never> {
    const atualizado = await this.orcamentosRepository.buscarPorId(id);
    if (atualizado?.status !== 'pendente') {
      throw new OrcamentoJaRespondidoException();
    }
    throw new OrdemServicoNaoAguardaAprovacaoException();
  }
}
