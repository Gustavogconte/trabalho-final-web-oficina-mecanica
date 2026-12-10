import { IsOptional, IsString, Length, MaxLength } from 'class-validator';

// só nome e telefone: e-mail é o login e o papel não muda depois de criado
export class AtualizarUsuarioDto {
  @IsOptional()
  @IsString({ message: 'nome deve ser um texto' })
  @Length(3, 100, { message: 'nome deve ter de 3 a 100 caracteres' })
  nome?: string;

  @IsOptional()
  @IsString({ message: 'telefone deve ser um texto' })
  @MaxLength(20, { message: 'telefone deve ter no máximo 20 caracteres' })
  telefone?: string;
}
