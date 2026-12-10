import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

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

export class TransicaoStatusInvalidaException extends ConflictException {
  constructor(de: string, para: string) {
    super(`Não é possível mudar a ordem de serviço de ${de} para ${para}`);
  }
}

export class OrcamentoNaoAprovadoException extends ConflictException {
  constructor() {
    super('A execução só pode começar com o orçamento aprovado');
  }
}

export class FotoInvalidaException extends BadRequestException {
  constructor() {
    super('Envie até 3 fotos JPG, PNG ou WEBP, de até 2 MB cada');
  }
}

export class FotoNaoEncontradaException extends NotFoundException {
  constructor() {
    super('Foto não encontrada');
  }
}
