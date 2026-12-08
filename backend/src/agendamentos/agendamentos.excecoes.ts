import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

// agendamento de outro cliente também responde 404, como se não existisse
export class AgendamentoNaoEncontradoException extends NotFoundException {
  constructor() {
    super('Agendamento não encontrado');
  }
}

// veículo inexistente e veículo de outro cliente respondem igual,
// assim ninguém descobre quais veículos existem
export class VeiculoNaoEncontradoException extends NotFoundException {
  constructor() {
    super('Veículo não encontrado');
  }
}

export class DataNoPassadoException extends BadRequestException {
  constructor() {
    super('A data e hora do agendamento precisam estar no futuro');
  }
}

// um veículo tem no máximo um agendamento solicitado ou confirmado por vez
export class AgendamentoAtivoException extends ConflictException {
  constructor() {
    super('Este veículo já tem um agendamento em aberto');
  }
}
