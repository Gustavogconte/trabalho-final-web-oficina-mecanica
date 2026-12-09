import { ConflictException, NotFoundException } from '@nestjs/common';

export class PlacaJaCadastradaException extends ConflictException {
  constructor() {
    super('Placa já cadastrada');
  }
}

// também é a resposta para o veículo de outro cliente, assim ninguém descobre que ele existe
export class VeiculoNaoEncontradoException extends NotFoundException {
  constructor() {
    super('Veículo não encontrado');
  }
}

export class VeiculoEmAtendimentoException extends ConflictException {
  constructor() {
    super(
      'O veículo tem agendamento ou ordem de serviço em andamento e não pode ser removido',
    );
  }
}
