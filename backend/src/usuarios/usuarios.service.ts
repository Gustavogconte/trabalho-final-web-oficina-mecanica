import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { EmailJaCadastradoException } from '../auth/auth.excecoes';
import type { UsuarioLogado } from '../auth/usuario-atual.decorator';
import { montarPagina } from '../comum/paginacao';
import { AtualizarStatusUsuarioDto } from './dto/atualizar-status-usuario.dto';
import { AtualizarUsuarioDto } from './dto/atualizar-usuario.dto';
import { CriarUsuarioDto } from './dto/criar-usuario.dto';
import { paraEndereco } from './dto/endereco.dto';
import { ListarUsuariosQueryDto } from './dto/listar-usuarios-query.dto';
import { RedefinirSenhaDto } from './dto/redefinir-senha.dto';
import { Usuario } from './usuario.entity';
import {
  DesativarPropriaContaException,
  MecanicoComOrdensEmAndamentoException,
  UsuarioNaoEncontradoException,
} from './usuarios.excecoes';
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

  async buscarParaAdmin(id: number) {
    const usuario = await this.usuariosRepository.buscarPorId(id);
    if (!usuario) {
      throw new UsuarioNaoEncontradoException();
    }
    return usuario;
  }

  // o admin cria mecânicos e outros admins (o cadastro público só cria clientes)
  async criarPeloAdmin(dto: CriarUsuarioDto) {
    const email = dto.email.toLowerCase();
    if (await this.usuariosRepository.buscarPorEmail(email)) {
      throw new EmailJaCadastradoException();
    }
    // mesmo custo do cadastro público: bcrypt 10
    const senha = await bcrypt.hash(dto.senha, 10);
    return this.usuariosRepository.criar({
      nome: dto.nome,
      email,
      senha,
      telefone: dto.telefone || null,
      endereco: dto.endereco ? paraEndereco(dto.endereco) : undefined,
      papel: dto.papel,
    });
  }

  async atualizar(id: number, dto: AtualizarUsuarioDto) {
    const usuario = await this.buscarParaAdmin(id);
    // nada para mudar: o update do TypeORM sem campos daria erro
    if (Object.values(dto).every((valor) => valor === undefined)) {
      return usuario;
    }
    // o e-mail é o login: não pode repetir o de outra pessoa
    const email = dto.email?.toLowerCase();
    if (email) {
      const dono = await this.usuariosRepository.buscarPorEmail(email);
      if (dono && dono.id !== id) {
        throw new EmailJaCadastradoException();
      }
    }
    return this.usuariosRepository.atualizar(id, {
      nome: dto.nome,
      email,
      // telefone vazio apaga o telefone; ausente mantém o atual
      telefone: dto.telefone === undefined ? undefined : dto.telefone || null,
      endereco: dto.endereco ? paraEndereco(dto.endereco) : undefined,
    });
  }

  // para quem esqueceu a senha: o admin define uma nova e passa para a pessoa
  async redefinirSenha(id: number, dto: RedefinirSenhaDto) {
    await this.buscarParaAdmin(id);
    const senha = await bcrypt.hash(dto.senha, 10);
    await this.usuariosRepository.atualizar(id, { senha });
  }

  async mudarStatus(
    id: number,
    dto: AtualizarStatusUsuarioDto,
    admin: UsuarioLogado,
  ) {
    const usuario = await this.buscarParaAdmin(id);
    if (!dto.ativo && usuario.id === admin.id) {
      throw new DesativarPropriaContaException();
    }
    if (
      !dto.ativo &&
      usuario.papel === 'mecanico' &&
      (await this.usuariosRepository.contarOrdensEmAndamento(usuario.id)) > 0
    ) {
      throw new MecanicoComOrdensEmAndamentoException();
    }
    return this.usuariosRepository.atualizar(id, { ativo: dto.ativo });
  }
}
