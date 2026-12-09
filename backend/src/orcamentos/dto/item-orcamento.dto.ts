import { Transform } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNumber,
  IsString,
  Length,
  Max,
  Min,
} from 'class-validator';
import { TIPOS_ITEM, type TipoItem } from '../item-orcamento.entity';

function apararTexto(value: unknown): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

// o subtotal não vem no body: ele é calculado no servidor
export class ItemOrcamentoDto {
  @IsIn(TIPOS_ITEM, { message: 'tipo deve ser peca ou servico' })
  tipo: TipoItem;

  @Transform(({ value }) => apararTexto(value))
  @IsString({ message: 'descricao deve ser um texto' })
  @Length(2, 150, { message: 'descricao deve ter de 2 a 150 caracteres' })
  descricao: string;

  @IsInt({ message: 'quantidade deve ser um número inteiro' })
  @Min(1, { message: 'quantidade deve ser no mínimo 1' })
  @Max(999, { message: 'quantidade deve ser no máximo 999' })
  quantidade: number;

  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'valorUnitario deve ser um número com até 2 casas decimais' },
  )
  @Min(0, { message: 'valorUnitario deve ser no mínimo 0' })
  @Max(100000, { message: 'valorUnitario deve ser no máximo 100000' })
  valorUnitario: number;
}
