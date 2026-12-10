import { Type } from 'class-transformer';
import {
  IsEmail,
  IsNotEmptyObject,
  IsOptional,
  IsString,
  Length,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { EnderecoDto } from './endereco.dto';

// cada seção da tela manda só os seus campos; o papel não muda depois de criado
export class AtualizarUsuarioDto {
  @IsOptional()
  @IsString({ message: 'nome deve ser um texto' })
  @Length(3, 100, { message: 'nome deve ter de 3 a 100 caracteres' })
  nome?: string;

  @IsOptional()
  @IsEmail({}, { message: 'email inválido' })
  email?: string;

  @IsOptional()
  @IsString({ message: 'telefone deve ser um texto' })
  @MaxLength(20, { message: 'telefone deve ter no máximo 20 caracteres' })
  telefone?: string;

  // o endereço vai inteiro, nunca campo a campo
  @IsOptional()
  @IsNotEmptyObject({}, { message: 'endereco não pode ser vazio' })
  @ValidateNested({ message: 'endereco deve ser um objeto' })
  @Type(() => EnderecoDto)
  endereco?: EnderecoDto;
}
