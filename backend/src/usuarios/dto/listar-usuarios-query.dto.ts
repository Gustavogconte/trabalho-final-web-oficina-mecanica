import { Transform } from 'class-transformer';
import { IsBoolean, IsIn, IsOptional } from 'class-validator';
import { PaginacaoQueryDto } from '../../comum/dto/paginacao-query.dto';
import { PAPEIS, type Papel } from '../usuario.entity';

// herda pagina e limite e acrescenta o filtro por papel
export class ListarUsuariosQueryDto extends PaginacaoQueryDto {
  @IsOptional()
  @IsIn(PAPEIS, { message: 'papel deve ser cliente, mecanico ou admin' })
  papel?: Papel;

  // na query string tudo é texto: "true" e "false" viram booleano
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    value === 'true' ? true : value === 'false' ? false : value,
  )
  @IsBoolean({ message: 'ativo deve ser true ou false' })
  ativo?: boolean;
}
