import { Injectable } from '@nestjs/common';
import { Usuario } from './usuario.entity';
import { UsuariosRepository } from './usuarios.repository';

@Injectable()
export class UsuariosService {
  constructor(private readonly usuariosRepository: UsuariosRepository) {}

  buscarPorEmail(email: string) {
    return this.usuariosRepository.buscarPorEmail(email);
  }

  criar(dados: Partial<Usuario>) {
    return this.usuariosRepository.criar(dados);
  }
}
