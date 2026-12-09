import { Injectable } from '@nestjs/common';
import type { UsuarioLogado } from '../auth/usuario-atual.decorator';
import { PaginacaoQueryDto } from '../comum/dto/paginacao-query.dto';
import { montarPagina } from '../comum/paginacao';
import { AtualizarVeiculoDto } from './dto/atualizar-veiculo.dto';
import { CriarVeiculoDto } from './dto/criar-veiculo.dto';
import { ListarVeiculosQueryDto } from './dto/listar-veiculos-query.dto';
import {
  PlacaJaCadastradaException,
  VeiculoEmAtendimentoException,
  VeiculoNaoEncontradoException,
} from './veiculos.excecoes';
import { VeiculosRepository } from './veiculos.repository';

@Injectable()
export class VeiculosService {
  constructor(private readonly veiculosRepository: VeiculosRepository) {}

  async listar(usuario: UsuarioLogado, query: ListarVeiculosQueryDto) {
    // o admin vê todos; o cliente, só os dele
    const clienteId = usuario.papel === 'admin' ? undefined : usuario.id;
    const [itens, total] = await this.veiculosRepository.listar(
      query,
      clienteId,
    );
    return montarPagina(itens, total, query);
  }

  async criar(usuario: UsuarioLogado, dto: CriarVeiculoDto) {
    // a placa é única no sistema, inclusive entre os veículos removidos
    const existente =
      await this.veiculosRepository.buscarPorPlacaInclusiveRemovidos(dto.placa);
    if (existente) {
      throw new PlacaJaCadastradaException();
    }

    // o dono é sempre quem está logado, nunca um id vindo do body
    return this.veiculosRepository.criar({ ...dto, clienteId: usuario.id });
  }

  // o dono e o admin podem ver; para os outros é como se o veículo não existisse
  async buscar(id: number, usuario: UsuarioLogado) {
    const veiculo = await this.veiculosRepository.buscarPorId(id);
    if (!veiculo) {
      throw new VeiculoNaoEncontradoException();
    }
    if (usuario.papel !== 'admin' && veiculo.clienteId !== usuario.id) {
      throw new VeiculoNaoEncontradoException();
    }
    return veiculo;
  }

  async atualizar(
    id: number,
    usuario: UsuarioLogado,
    dto: AtualizarVeiculoDto,
  ) {
    const veiculo = await this.buscar(id, usuario);

    // a placa nova não pode ser de outro veículo, nem de um removido
    if (dto.placa && dto.placa !== veiculo.placa) {
      const existente =
        await this.veiculosRepository.buscarPorPlacaInclusiveRemovidos(
          dto.placa,
        );
      if (existente) {
        throw new PlacaJaCadastradaException();
      }
    }

    return this.veiculosRepository.atualizar(veiculo, dto);
  }

  async remover(id: number, usuario: UsuarioLogado) {
    const veiculo = await this.buscar(id, usuario);

    // agendamento ativo ou OS que ainda não terminou impedem a remoção
    const agendamentosAtivos = await this.veiculosRepository.contarAgendamentos(
      veiculo.id,
      ['solicitado', 'confirmado'],
    );
    const ordensEmAndamento = await this.veiculosRepository.contarOrdensServico(
      veiculo.id,
      [
        'aberta',
        'em_diagnostico',
        'aguardando_aprovacao',
        'aprovada',
        'em_execucao',
      ],
    );
    if (agendamentosAtivos > 0 || ordensEmAndamento > 0) {
      throw new VeiculoEmAtendimentoException();
    }

    await this.veiculosRepository.remover(veiculo.id);
  }

  // RF9: o dono e o admin consultam as manutenções do veículo
  async historico(
    id: number,
    usuario: UsuarioLogado,
    query: PaginacaoQueryDto,
  ) {
    const veiculo = await this.buscar(id, usuario);
    const [ordens, total] = await this.veiculosRepository.listarHistorico(
      veiculo.id,
      query,
    );

    // do mecânico vai só o id e o nome, sem o e-mail e o telefone dele
    const itens = ordens.map((ordem) => ({
      ...ordem,
      mecanico: { id: ordem.mecanico.id, nome: ordem.mecanico.nome },
    }));
    return montarPagina(itens, total, query);
  }
}
