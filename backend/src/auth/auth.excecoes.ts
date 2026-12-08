import { ConflictException, UnauthorizedException } from '@nestjs/common';

export class EmailJaCadastradoException extends ConflictException {
  constructor() {
    super('E-mail já cadastrado');
  }
}

// a mesma mensagem para e-mail inexistente e senha errada,
// assim ninguém descobre quais e-mails estão cadastrados
export class CredenciaisInvalidasException extends UnauthorizedException {
  constructor() {
    super('E-mail ou senha inválidos');
  }
}
