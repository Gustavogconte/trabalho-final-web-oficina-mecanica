import { OmitType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';
import {
  IsIn,
  IsNotEmptyObject,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { CadastroDto } from '../../auth/dto/cadastro.dto';
import { PAPEIS, type Papel } from '../usuario.entity';
import { EnderecoDto } from './endereco.dto';

// o admin cadastra com as mesmas regras do cadastro público, mas escolhe o papel;
// o endereço só é obrigatório para cliente
export class CriarUsuarioDto extends OmitType(CadastroDto, ['endereco']) {
  @IsIn(PAPEIS, { message: 'papel deve ser cliente, mecanico ou admin' })
  papel: Papel;

  @ValidateIf(
    (dto: CriarUsuarioDto) =>
      dto.papel === 'cliente' || dto.endereco !== undefined,
  )
  @IsNotEmptyObject({}, { message: 'endereco é obrigatório para cliente' })
  @ValidateNested({ message: 'endereco deve ser um objeto' })
  @Type(() => EnderecoDto)
  endereco?: EnderecoDto;
}
