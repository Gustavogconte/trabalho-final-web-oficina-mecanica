import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UsuariosService } from '../usuarios/usuarios.service';
import { EmailJaCadastradoException } from './auth.excecoes';
import { CadastroDto } from './dto/cadastro.dto';

@Injectable()
export class AuthService {
  constructor(private readonly usuariosService: UsuariosService) {}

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
      papel: 'cliente',
    });
  }
}
