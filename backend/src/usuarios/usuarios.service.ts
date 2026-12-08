import { Injectable } from '@nestjs/common';
import { montarPagina } from '../comum/paginacao';
import { ListarUsuariosQueryDto } from './dto/listar-usuarios-query.dto';
import { Usuario } from './usuario.entity';
import { UsuariosRepository } from './usuarios.repository';

@Injectable()
export class UsuariosService {
  constructor(private readonly usuariosRepository: UsuariosRepository) {}

  buscarPorId(id: number) {
    return this.usuariosRepository.buscarPorId(id);
  }

  buscarPorEmail(email: string) {
    return this.usuariosRepository.buscarPorEmail(email);
  }

  buscarPorEmailComSenha(email: string) {
    return this.usuariosRepository.buscarPorEmailComSenha(email);
  }

  criar(dados: Partial<Usuario>) {
    return this.usuariosRepository.criar(dados);
  }

  async listar(query: ListarUsuariosQueryDto) {
    const [itens, total] = await this.usuariosRepository.listar(query);
    return montarPagina(itens, total, query);
  }
}
