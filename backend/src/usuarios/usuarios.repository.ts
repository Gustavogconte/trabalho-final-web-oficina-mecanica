import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { OrdemServico } from '../ordens-servico/ordem-servico.entity';
import { ListarUsuariosQueryDto } from './dto/listar-usuarios-query.dto';
import { Usuario } from './usuario.entity';

@Injectable()
export class UsuariosRepository {
  constructor(
    @InjectRepository(Usuario)
    private readonly repositorio: Repository<Usuario>,
    // só para contar as OS em andamento antes de desativar um mecânico
    @InjectRepository(OrdemServico)
    private readonly ordens: Repository<OrdemServico>,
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
      select: {
        id: true,
        nome: true,
        email: true,
        papel: true,
        senha: true,
        ativo: true,
      },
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
      where: { papel: query.papel, ativo: query.ativo },
      order: { nome: 'ASC' },
      skip: (query.pagina - 1) * query.limite,
      take: query.limite,
    });
  }

  async atualizar(id: number, dados: Partial<Usuario>) {
    await this.repositorio.update({ id }, dados);
    return this.repositorio.findOneBy({ id });
  }

  contarOrdensEmAndamento(mecanicoId: number) {
    return this.ordens.count({
      where: {
        mecanicoId,
        status: In([
          'aberta',
          'em_diagnostico',
          'aguardando_aprovacao',
          'aprovada',
          'em_execucao',
        ]),
      },
    });
  }
}
