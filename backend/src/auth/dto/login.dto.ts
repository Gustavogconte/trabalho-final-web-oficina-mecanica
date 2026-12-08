import { PickType } from '@nestjs/mapped-types';
import { CadastroDto } from './cadastro.dto';

// pega do cadastro só o email e a senha, com as mesmas validações
export class LoginDto extends PickType(CadastroDto, [
  'email',
  'senha',
] as const) {}
