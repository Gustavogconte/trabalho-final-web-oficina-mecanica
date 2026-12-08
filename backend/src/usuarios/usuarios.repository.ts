import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ListarUsuariosQueryDto } from './dto/listar-usuarios-query.dto';
import { Usuario } from './usuario.entity';

@Injectable()
export class UsuariosRepository {
  constructor(
    @InjectRepository(Usuario)
    private readonly repositorio: Repository<Usuario>,
  ) {}

  buscarPorId(id: number) {
    return this.repositorio.findOneBy({ id });
  }

  buscarPorEmail(email: string) {
    return this.repositorio.findOneBy({ email });
  }

  // a senha tem select: false, então o login precisa pedir a coluna de forma explícita
  buscarPorEmailComSenha(email: string) {
    return this.repositorio.findOne({
      where: { email },
      select: { id: true, nome: true, email: true, papel: true, senha: true },
    });
  }

  async criar(dados: Partial<Usuario>) {
    const usuario = await this.repositorio.save(this.repositorio.create(dados));
    // busca de novo: como a senha tem select: false, ela não volta na consulta
    return this.repositorio.findOneByOrFail({ id: usuario.id });
  }

  // findAndCount devolve a página e o total; papel undefined não filtra
  listar(query: ListarUsuariosQueryDto) {
    return this.repositorio.findAndCount({
      where: { papel: query.papel },
      order: { nome: 'ASC' },
      skip: (query.pagina - 1) * query.limite,
      take: query.limite,
    });
  }
}
