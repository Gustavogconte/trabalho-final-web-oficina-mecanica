import { ForbiddenException, Injectable } from '@nestjs/common';
import type { UsuarioLogado } from '../auth/usuario-atual.decorator';
import { montarPagina } from '../comum/paginacao';
import { Papel } from '../usuarios/usuario.entity';
import {
  AtualizarStatusOrdemServicoDto,
  StatusAlteravel,
} from './dto/atualizar-status-ordem-servico.dto';
import { CriarDiagnosticoDto } from './dto/criar-diagnostico.dto';
import {
  ArquivoEnviado,
  MAXIMO_FOTOS,
  TAMANHO_MAXIMO_FOTO,
  tipoDaImagem,
} from './fotos';
import { ListarOrdensServicoQueryDto } from './dto/listar-ordens-servico-query.dto';
import { OrdemServico, StatusOrdemServico } from './ordem-servico.entity';
import {
  DiagnosticoForaDeHoraException,
  FotoInvalidaException,
  FotoNaoEncontradaException,
  OrcamentoNaoAprovadoException,
  OrdemServicoNaoEncontradaException,
  TransicaoStatusInvalidaException,
} from './ordens-servico.excecoes';
import {
  FiltroOrdensServico,
  OrdensServicoRepository,
} from './ordens-servico.repository';

// do mecânico e do dono do veículo vão só o id e o nome, sem e-mail e telefone
function resumirPessoas(ordem: OrdemServico) {
  const { cliente } = ordem.veiculo;
  return {
    ...ordem,
    veiculo: {
      ...ordem.veiculo,
      cliente: { id: cliente.id, nome: cliente.nome },
    },
    mecanico: { id: ordem.mecanico.id, nome: ordem.mecanico.nome },
  };
}

// RF8: para cada status de destino, de quais status cada papel pode levar a OS até ele
const TRANSICOES: Record<
  StatusAlteravel,
  Partial<Record<Papel, StatusOrdemServico[]>>
> = {
  em_diagnostico: { mecanico: ['aberta'] },
  em_execucao: { mecanico: ['aprovada'] },
  concluida: { mecanico: ['em_execucao'] },
  // o admin cancela em qualquer etapa antes de concluir; o mecânico, só antes do orçamento
  cancelada: {
    mecanico: ['aberta', 'em_diagnostico'],
    admin: [
      'aberta',
      'em_diagnostico',
      'aguardando_aprovacao',
      'aprovada',
      'em_execucao',
    ],
  },
};

@Injectable()
export class OrdensServicoService {
  constructor(
    private readonly ordensServicoRepository: OrdensServicoRepository,
  ) {}

  async listar(usuario: UsuarioLogado, query: ListarOrdensServicoQueryDto) {
    // o mecânico vê as dele, o cliente as dos veículos dele e o admin todas
    const filtro: FiltroOrdensServico = {};
    if (usuario.papel === 'mecanico') {
      filtro.mecanicoId = usuario.id;
    }
    if (usuario.papel === 'cliente') {
      filtro.clienteId = usuario.id;
    }

    const [ordens, total] = await this.ordensServicoRepository.listar(
      query,
      filtro,
    );
    return montarPagina(ordens.map(resumirPessoas), total, query);
  }

  async buscar(id: number, usuario: UsuarioLogado) {
    const ordem = await this.buscarComAcesso(id, usuario);
    return resumirPessoas(ordem);
  }

  // RF5: só o mecânico responsável registra, e só antes do orçamento
  async registrarDiagnostico(
    id: number,
    usuario: UsuarioLogado,
    dto: CriarDiagnosticoDto,
    arquivos: ArquivoEnviado[] = [],
  ) {
    if (usuario.papel !== 'mecanico') {
      throw new ForbiddenException();
    }
    // o tipo vem dos bytes do arquivo, não do nome nem do que o navegador diz
    const fotos = arquivos.map((arquivo) => {
      const tipo = tipoDaImagem(arquivo.buffer);
      if (!tipo || arquivo.size > TAMANHO_MAXIMO_FOTO) {
        throw new FotoInvalidaException();
      }
      return { tipo, dados: arquivo.buffer };
    });
    if (fotos.length > MAXIMO_FOTOS) {
      throw new FotoInvalidaException();
    }
    const ordem = await this.buscarComAcesso(id, usuario);
    if (ordem.status !== 'aberta' && ordem.status !== 'em_diagnostico') {
      throw new DiagnosticoForaDeHoraException();
    }

    // o primeiro diagnóstico tira a OS de aberta e coloca em diagnóstico
    const novoStatus = ordem.status === 'aberta' ? 'em_diagnostico' : undefined;
    const diagnostico = await this.ordensServicoRepository.registrarDiagnostico(
      ordem.id,
      { ...dto, fotos },
      novoStatus ?? ordem.status,
    );
    if (!diagnostico) {
      throw new DiagnosticoForaDeHoraException();
    }
    // os bytes não voltam no JSON: das fotos vai só o id
    return {
      ...diagnostico,
      fotos: diagnostico.fotos.map((foto) => ({ id: foto.id })),
    };
  }

  // a foto segue a mesma regra da OS: mecânico responsável, dono do veículo e admin
  async buscarFoto(id: number, fotoId: number, usuario: UsuarioLogado) {
    const ordem = await this.buscarComAcesso(id, usuario);
    const foto = await this.ordensServicoRepository.buscarFoto(
      ordem.id,
      fotoId,
    );
    if (!foto) {
      throw new FotoNaoEncontradaException();
    }
    return foto;
  }

  async mudarStatus(
    id: number,
    usuario: UsuarioLogado,
    dto: AtualizarStatusOrdemServicoDto,
  ) {
    if (usuario.papel !== 'mecanico' && usuario.papel !== 'admin') {
      throw new ForbiddenException();
    }
    const ordem = await this.buscarComAcesso(id, usuario);

    const origens = TRANSICOES[dto.status][usuario.papel] ?? [];
    if (!origens.includes(ordem.status)) {
      throw new TransicaoStatusInvalidaException(ordem.status, dto.status);
    }
    // a execução só começa com o orçamento aprovado pelo cliente
    if (
      dto.status === 'em_execucao' &&
      ordem.orcamento?.status !== 'aprovado'
    ) {
      throw new OrcamentoNaoAprovadoException();
    }
    // concluir a OS conclui o agendamento; cancelar a OS cancela o agendamento
    if (dto.status === 'concluida') {
      const mudou = await this.ordensServicoRepository.mudarStatus(
        ordem,
        { status: 'concluida', concluidaEm: new Date() },
        'concluido',
        origens,
      );
      if (!mudou) {
        throw new TransicaoStatusInvalidaException(ordem.status, dto.status);
      }
    } else if (dto.status === 'cancelada') {
      const mudou = await this.ordensServicoRepository.mudarStatus(
        ordem,
        { status: 'cancelada' },
        'cancelado',
        origens,
      );
      if (!mudou) {
        throw new TransicaoStatusInvalidaException(ordem.status, dto.status);
      }
    } else {
      const mudou = await this.ordensServicoRepository.mudarStatus(
        ordem,
        { status: dto.status },
        undefined,
        origens,
      );
      if (!mudou) {
        throw new TransicaoStatusInvalidaException(ordem.status, dto.status);
      }
    }

    return this.buscar(ordem.id, usuario);
  }

  // o mecânico responsável, o dono do veículo e o admin podem ver;
  // para os outros é como se a OS não existisse
  private async buscarComAcesso(id: number, usuario: UsuarioLogado) {
    const ordem = await this.ordensServicoRepository.buscarPorId(id);
    if (!ordem) {
      throw new OrdemServicoNaoEncontradaException();
    }

    const temAcesso =
      usuario.papel === 'admin' ||
      (usuario.papel === 'mecanico' && ordem.mecanicoId === usuario.id) ||
      (usuario.papel === 'cliente' && ordem.veiculo.clienteId === usuario.id);
    if (!temAcesso) {
      throw new OrdemServicoNaoEncontradaException();
    }
    return ordem;
  }
}
