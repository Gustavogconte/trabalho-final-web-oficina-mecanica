import { Transform } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsISO8601,
  IsString,
  Length,
  Matches,
  Min,
} from 'class-validator';
import { TIPOS_AGENDAMENTO, type TipoAgendamento } from '../agendamento.entity';

// data e hora com fuso, por exemplo 2026-12-15T09:00:00-03:00:
// sem o fuso, o servidor não teria como saber a hora certa do cliente
const DATA_HORA_COM_FUSO =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})$/;

export class CriarAgendamentoDto {
  @IsInt({ message: 'veiculoId deve ser um número inteiro' })
  @Min(1, { message: 'veiculoId deve ser no mínimo 1' })
  veiculoId: number;

  // strict recusa datas que não existem, como 2026-02-30
  @IsISO8601({ strict: true }, { message: 'dataHora deve ser uma data válida' })
  @Matches(DATA_HORA_COM_FUSO, {
    message:
      'dataHora deve ter data, hora e fuso, por exemplo 2026-12-15T09:00:00-03:00',
  })
  dataHora: string;

  @IsIn(TIPOS_AGENDAMENTO, { message: 'tipo deve ser manutencao ou reparacao' })
  tipo: TipoAgendamento;

  // tira os espaços das pontas antes de validar: texto só de espaços não passa
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'descricao deve ser um texto' })
  @Length(5, 500, { message: 'descricao deve ter de 5 a 500 caracteres' })
  descricao: string;
}
