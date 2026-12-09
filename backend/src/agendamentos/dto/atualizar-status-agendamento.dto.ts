import { Transform } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

// as mudanças feitas por esta rota; concluido só vem com a conclusão da OS
export const NOVOS_STATUS_AGENDAMENTO = ['confirmado', 'cancelado'] as const;
export type NovoStatusAgendamento = (typeof NOVOS_STATUS_AGENDAMENTO)[number];

export class AtualizarStatusAgendamentoDto {
  @IsIn(NOVOS_STATUS_AGENDAMENTO, {
    message: 'status deve ser confirmado ou cancelado',
  })
  status: NovoStatusAgendamento;

  // obrigatório só para confirmar: essa regra fica no service
  @IsOptional()
  @IsInt({ message: 'mecanicoId deve ser um número inteiro' })
  @Min(1, { message: 'mecanicoId deve ser no mínimo 1' })
  mecanicoId?: number;

  // sem os espaços das pontas; texto vazio conta como não enviado
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || undefined : value,
  )
  @IsString({ message: 'observacao deve ser um texto' })
  @MaxLength(300, { message: 'observacao deve ter no máximo 300 caracteres' })
  observacao?: string;
}
