import { IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginacaoQueryDto } from '../../comum/dto/paginacao-query.dto';

// herda pagina e limite e acrescenta a busca por placa ou modelo
export class ListarVeiculosQueryDto extends PaginacaoQueryDto {
  @IsOptional()
  @IsString({ message: 'busca deve ser um texto' })
  @MaxLength(80, { message: 'busca deve ter no máximo 80 caracteres' })
  busca?: string;
}
