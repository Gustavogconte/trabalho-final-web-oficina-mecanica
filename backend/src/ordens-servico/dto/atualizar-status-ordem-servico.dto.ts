import { IsIn } from 'class-validator';

// aguardando_aprovacao e aprovada só acontecem pelo orçamento, por isso não entram aqui
export const STATUS_ALTERAVEIS = [
  'em_diagnostico',
  'em_execucao',
  'concluida',
  'cancelada',
] as const;
export type StatusAlteravel = (typeof STATUS_ALTERAVEIS)[number];

export class AtualizarStatusOrdemServicoDto {
  @IsIn(STATUS_ALTERAVEIS, {
    message:
      'status deve ser em_diagnostico, em_execucao, concluida ou cancelada',
  })
  status: StatusAlteravel;
}
