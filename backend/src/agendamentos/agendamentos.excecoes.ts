import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import type { StatusAgendamento } from './agendamento.entity';

// como cada status aparece nas mensagens
const ROTULOS_STATUS: Record<StatusAgendamento, string> = {
  solicitado: 'solicitado',
  confirmado: 'confirmado',
  cancelado: 'cancelado',
  concluido: 'concluído',
};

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

// o cliente pode cancelar o próprio pedido, mas quem confirma é o admin
export class ConfirmacaoSomenteAdminException extends ForbiddenException {
  constructor() {
    super('Só o administrador pode confirmar agendamentos');
  }
}

export class MecanicoObrigatorioException extends BadRequestException {
  constructor() {
    super('Informe o mecânico responsável para confirmar o agendamento');
  }
}

// o id precisa ser de um usuário ativo com papel mecanico
export class MecanicoInvalidoException extends BadRequestException {
  constructor() {
    super('O mecânico informado não existe ou está desativado');
  }
}

// mudança fora do fluxo da seção 7 do contrato
export class TransicaoInvalidaException extends ConflictException {
  constructor(atual: StatusAgendamento, acao: 'confirmar' | 'cancelar') {
    super(`Não é possível ${acao} um agendamento ${ROTULOS_STATUS[atual]}`);
  }
}

// o admin só cancela um agendamento confirmado enquanto a OS está aberta
export class OrdemServicoEmAndamentoException extends ConflictException {
  constructor() {
    super(
      'A ordem de serviço já começou, então o agendamento não pode mais ser cancelado',
    );
  }
}
