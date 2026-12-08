import { IsIn, IsOptional } from 'class-validator';
import { PaginacaoQueryDto } from '../../comum/dto/paginacao-query.dto';
import { PAPEIS, type Papel } from '../usuario.entity';

// herda pagina e limite e acrescenta o filtro por papel
export class ListarUsuariosQueryDto extends PaginacaoQueryDto {
  @IsOptional()
  @IsIn(PAPEIS, { message: 'papel deve ser cliente, mecanico ou admin' })
  papel?: Papel;
}
