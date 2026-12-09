import { Transform } from 'class-transformer';
import { IsString, Length } from 'class-validator';

function apararTexto(value: unknown): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

export class CriarDiagnosticoDto {
  @Transform(({ value }) => apararTexto(value))
  @IsString({ message: 'descricao deve ser um texto' })
  @Length(5, 1000, { message: 'descricao deve ter de 5 a 1000 caracteres' })
  descricao: string;

  @Transform(({ value }) => apararTexto(value))
  @IsString({ message: 'servicosNecessarios deve ser um texto' })
  @Length(5, 1000, {
    message: 'servicosNecessarios deve ter de 5 a 1000 caracteres',
  })
  servicosNecessarios: string;
}
