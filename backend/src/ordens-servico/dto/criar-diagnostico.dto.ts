import { IsString, Length } from 'class-validator';

export class CriarDiagnosticoDto {
  @IsString({ message: 'descricao deve ser um texto' })
  @Length(5, 1000, { message: 'descricao deve ter de 5 a 1000 caracteres' })
  descricao: string;

  @IsString({ message: 'servicosNecessarios deve ser um texto' })
  @Length(5, 1000, {
    message: 'servicosNecessarios deve ter de 5 a 1000 caracteres',
  })
  servicosNecessarios: string;
}
