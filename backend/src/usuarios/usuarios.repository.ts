import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Usuario } from './usuario.entity';

@Injectable()
export class UsuariosRepository {
  constructor(
    @InjectRepository(Usuario)
    private readonly repositorio: Repository<Usuario>,
  ) {}

  buscarPorEmail(email: string) {
    return this.repositorio.findOneBy({ email });
  }

  async criar(dados: Partial<Usuario>) {
    const usuario = await this.repositorio.save(this.repositorio.create(dados));
    // busca de novo: como a senha tem select: false, ela não volta na consulta
    return this.repositorio.findOneByOrFail({ id: usuario.id });
  }
}
