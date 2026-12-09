import { ConflictException, NotFoundException } from '@nestjs/common';

// também é a resposta para a OS de outro usuário, assim ninguém descobre que ela existe
export class OrdemServicoNaoEncontradaException extends NotFoundException {
  constructor() {
    super('Ordem de serviço não encontrada');
  }
}

export class DiagnosticoForaDeHoraException extends ConflictException {
  constructor() {
    super(
      'O diagnóstico só pode ser registrado com a ordem de serviço aberta ou em diagnóstico',
    );
  }
}
