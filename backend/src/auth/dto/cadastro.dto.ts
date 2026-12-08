import {
  IsEmail,
  IsOptional,
  IsString,
  Length,
  MaxLength,
} from 'class-validator';

// não tem campo papel: com o whitelist, quem tentar mandar o papel recebe 400
export class CadastroDto {
  @IsString({ message: 'nome deve ser um texto' })
  @Length(3, 100, { message: 'nome deve ter de 3 a 100 caracteres' })
  nome: string;

  @IsEmail({}, { message: 'email inválido' })
  email: string;

  // o bcrypt só considera os primeiros 72 bytes da senha
  @IsString({ message: 'senha deve ser um texto' })
  @Length(8, 72, { message: 'senha deve ter de 8 a 72 caracteres' })
  senha: string;

  @IsOptional()
  @IsString({ message: 'telefone deve ser um texto' })
  @MaxLength(20, { message: 'telefone deve ter no máximo 20 caracteres' })
  telefone?: string;
}
