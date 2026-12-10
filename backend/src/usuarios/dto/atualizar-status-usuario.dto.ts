import { IsBoolean } from 'class-validator';

export class AtualizarStatusUsuarioDto {
  @IsBoolean({ message: 'ativo deve ser true ou false' })
  ativo: boolean;
}
