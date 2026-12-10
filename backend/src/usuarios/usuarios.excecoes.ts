import { ConflictException, NotFoundException } from '@nestjs/common';

export class UsuarioNaoEncontradoException extends NotFoundException {
  constructor() {
    super('Usuário não encontrado');
  }
}

// sem esta regra o admin poderia se trancar fora do sistema
export class DesativarPropriaContaException extends ConflictException {
  constructor() {
    super('Você não pode desativar a sua própria conta');
  }
}

export class MecanicoComOrdensEmAndamentoException extends ConflictException {
  constructor() {
    super(
      'Este mecânico tem ordens de serviço em andamento. Conclua ou cancele as OS antes de desativá-lo.',
    );
  }
}
