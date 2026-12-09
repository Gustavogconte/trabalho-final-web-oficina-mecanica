import { ConflictException, NotFoundException } from '@nestjs/common';

// também é a resposta para o orçamento de outro usuário, assim ninguém descobre que ele existe
export class OrcamentoNaoEncontradoException extends NotFoundException {
  constructor() {
    super('Orçamento não encontrado');
  }
}

export class OrcamentoJaCadastradoException extends ConflictException {
  constructor() {
    super('Esta ordem de serviço já tem orçamento');
  }
}

export class OrcamentoForaDeHoraException extends ConflictException {
  constructor() {
    super(
      'O orçamento só pode ser elaborado com a ordem de serviço em diagnóstico',
    );
  }
}

export class DiagnosticoObrigatorioException extends ConflictException {
  constructor() {
    super('O orçamento exige ao menos um diagnóstico registrado');
  }
}
