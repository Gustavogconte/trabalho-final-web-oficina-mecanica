import { IsIn } from 'class-validator';
import { CadastroDto } from '../../auth/dto/cadastro.dto';
import { PAPEIS, type Papel } from '../usuario.entity';

// o admin cadastra com as mesmas regras do cadastro público, mas escolhe o papel
export class CriarUsuarioDto extends CadastroDto {
  @IsIn(PAPEIS, { message: 'papel deve ser cliente, mecanico ou admin' })
  papel: Papel;
}
