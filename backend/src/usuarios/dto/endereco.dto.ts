import { Transform } from 'class-transformer';
import {
  IsIn,
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
} from 'class-validator';
import { Endereco, UFS } from '../endereco';

const limpar = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class EnderecoDto {
  @Transform(limpar)
  @Matches(/^\d{5}-?\d{3}$/, { message: 'cep deve ter 8 dígitos' })
  cep: string;

  @Transform(limpar)
  @IsString({ message: 'logradouro deve ser um texto' })
  @Length(3, 150, { message: 'logradouro deve ter de 3 a 150 caracteres' })
  logradouro: string;

  @Transform(limpar)
  @IsString({ message: 'numero deve ser um texto' })
  @Length(1, 10, { message: 'numero deve ter de 1 a 10 caracteres' })
  numero: string;

  @IsOptional()
  @Transform(limpar)
  @IsString({ message: 'complemento deve ser um texto' })
  @MaxLength(60, { message: 'complemento deve ter no máximo 60 caracteres' })
  complemento?: string;

  @Transform(limpar)
  @IsString({ message: 'bairro deve ser um texto' })
  @Length(2, 80, { message: 'bairro deve ter de 2 a 80 caracteres' })
  bairro: string;

  @Transform(limpar)
  @IsString({ message: 'cidade deve ser um texto' })
  @Length(2, 80, { message: 'cidade deve ter de 2 a 80 caracteres' })
  cidade: string;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value,
  )
  @IsIn(UFS, { message: 'uf deve ser a sigla de um estado' })
  uf: string;
}

// o que vai para o banco: CEP só com dígitos e complemento vazio como nulo
export function paraEndereco(dto: EnderecoDto): Endereco {
  return {
    cep: dto.cep.replace('-', ''),
    logradouro: dto.logradouro,
    numero: dto.numero,
    complemento: dto.complemento || null,
    bairro: dto.bairro,
    cidade: dto.cidade,
    uf: dto.uf,
  };
}
