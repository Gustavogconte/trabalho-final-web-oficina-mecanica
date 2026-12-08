import { Injectable } from '@nestjs/common';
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
}
