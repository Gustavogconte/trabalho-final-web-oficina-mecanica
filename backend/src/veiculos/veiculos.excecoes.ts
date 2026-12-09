import { ConflictException } from '@nestjs/common';

export class PlacaJaCadastradaException extends ConflictException {
  constructor() {
    super('Placa já cadastrada');
  }
}
