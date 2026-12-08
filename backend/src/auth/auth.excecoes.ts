import { ConflictException } from '@nestjs/common';

export class EmailJaCadastradoException extends ConflictException {
  constructor() {
    super('E-mail já cadastrado');
  }
}
