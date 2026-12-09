import { Injectable } from '@nestjs/common';
import type { UsuarioLogado } from '../auth/usuario-atual.decorator';
import { montarPagina } from '../comum/paginacao';
import { CriarDiagnosticoDto } from './dto/criar-diagnostico.dto';
import { ListarOrdensServicoQueryDto } from './dto/listar-ordens-servico-query.dto';
import { OrdemServico } from './ordem-servico.entity';
import {
  DiagnosticoForaDeHoraException,
  OrdemServicoNaoEncontradaException,
} from './ordens-servico.excecoes';
import {
  FiltroOrdensServico,
  OrdensServicoRepository,
} from './ordens-servico.repository';

// do mecânico vai só o id e o nome, sem o e-mail e o telefone dele
function resumirMecanico(ordem: OrdemServico) {
  return {
    ...ordem,
    mecanico: { id: ordem.mecanico.id, nome: ordem.mecanico.nome },
  };
}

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
    return montarPagina(ordens.map(resumirMecanico), total, query);
  }

  async buscar(id: number, usuario: UsuarioLogado) {
    const ordem = await this.buscarComAcesso(id, usuario);
    return resumirMecanico(ordem);
  }

  // RF5: só o mecânico responsável registra, e só antes do orçamento
  async registrarDiagnostico(
    id: number,
    usuario: UsuarioLogado,
    dto: CriarDiagnosticoDto,
  ) {
    const ordem = await this.buscarComAcesso(id, usuario);
    if (ordem.status !== 'aberta' && ordem.status !== 'em_diagnostico') {
      throw new DiagnosticoForaDeHoraException();
    }

    // o primeiro diagnóstico tira a OS de aberta e coloca em diagnóstico
    const novoStatus = ordem.status === 'aberta' ? 'em_diagnostico' : undefined;
    return this.ordensServicoRepository.registrarDiagnostico(
      ordem.id,
      dto,
      novoStatus,
    );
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
