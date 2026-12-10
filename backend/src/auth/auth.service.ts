import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { paraEndereco } from '../usuarios/dto/endereco.dto';
import { UsuariosService } from '../usuarios/usuarios.service';
import {
  ContaDesativadaException,
  CredenciaisInvalidasException,
  EmailJaCadastradoException,
} from './auth.excecoes';
import { CadastroDto } from './dto/cadastro.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly jwtService: JwtService,
  ) {}

  async cadastrar(dto: CadastroDto) {
    const email = dto.email.toLowerCase();

    const existente = await this.usuariosService.buscarPorEmail(email);
    if (existente) {
      throw new EmailJaCadastradoException();
    }

    // custo 10 = 2^10 rodadas, deixa lenta cada tentativa de adivinhar a senha
    const senha = await bcrypt.hash(dto.senha, 10);

    // o cadastro público sempre cria um cliente
    return this.usuariosService.criar({
      nome: dto.nome,
      email,
      senha,
      // telefone vazio vira nulo
      telefone: dto.telefone || null,
      endereco: paraEndereco(dto.endereco),
      papel: 'cliente',
    });
  }

  async login(dto: LoginDto) {
    const usuario = await this.usuariosService.buscarPorEmailComSenha(
      dto.email.toLowerCase(),
    );
    if (!usuario) {
      throw new CredenciaisInvalidasException();
    }

    const senhaCorreta = await bcrypt.compare(dto.senha, usuario.senha);
    if (!senhaCorreta) {
      throw new CredenciaisInvalidasException();
    }
    if (usuario.ativo === false) {
      throw new ContaDesativadaException();
    }

    // payload mínimo: só o que os guards precisam para saber quem é e o que pode
    const token = await this.jwtService.signAsync({
      sub: usuario.id,
      email: usuario.email,
      papel: usuario.papel,
    });

    return {
      token,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        papel: usuario.papel,
      },
    };
  }

  async perfil(id: number) {
    const usuario = await this.usuariosService.buscarPorId(id);
    // o token pode ser de um usuário que não existe mais (por exemplo, depois de rodar o seed de novo)
    if (!usuario) {
      throw new UnauthorizedException('Usuário do token não encontrado');
    }
    // o front confere o perfil a cada página: desativar a conta encerra a sessão dele
    if (usuario.ativo === false) {
      throw new ContaDesativadaException();
    }
    return usuario;
  }
}
