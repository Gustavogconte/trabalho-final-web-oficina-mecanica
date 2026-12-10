import { IsString, Length } from 'class-validator';

// o admin define uma senha nova para quem esqueceu a sua
export class RedefinirSenhaDto {
  // o bcrypt só considera os primeiros 72 bytes da senha
  @IsString({ message: 'senha deve ser um texto' })
  @Length(8, 72, { message: 'senha deve ter de 8 a 72 caracteres' })
  senha: string;
}
