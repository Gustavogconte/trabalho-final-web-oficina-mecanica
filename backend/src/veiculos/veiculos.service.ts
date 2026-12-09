import { Injectable } from '@nestjs/common';
import type { UsuarioLogado } from '../auth/usuario-atual.decorator';
import { montarPagina } from '../comum/paginacao';
import { CriarVeiculoDto } from './dto/criar-veiculo.dto';
import { ListarVeiculosQueryDto } from './dto/listar-veiculos-query.dto';
import { PlacaJaCadastradaException } from './veiculos.excecoes';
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
}
