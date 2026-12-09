import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { ItemOrcamentoDto } from './item-orcamento.dto';

export class CriarOrcamentoDto {
  @IsInt({ message: 'ordemServicoId deve ser um número inteiro' })
  @Min(1, { message: 'ordemServicoId deve ser no mínimo 1' })
  ordemServicoId: number;

  @IsOptional()
  @IsString({ message: 'observacao deve ser um texto' })
  @MaxLength(500, { message: 'observacao deve ter no máximo 500 caracteres' })
  observacao?: string;

  @IsArray({ message: 'itens deve ser uma lista' })
  @ArrayMinSize(1, { message: 'itens deve ter no mínimo 1 item' })
  @ArrayMaxSize(30, { message: 'itens deve ter no máximo 30 itens' })
  // o @Type transforma cada item em ItemOrcamentoDto e o ValidateNested aplica as regras dele
  @ValidateNested({ each: true, message: 'cada item deve ser um objeto' })
  @Type(() => ItemOrcamentoDto)
  itens: ItemOrcamentoDto[];
}
