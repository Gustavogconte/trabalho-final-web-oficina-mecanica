import { IsIn, IsOptional } from 'class-validator';
import { PaginacaoQueryDto } from '../../comum/dto/paginacao-query.dto';
import { STATUS_ORCAMENTO, type StatusOrcamento } from '../orcamento.entity';

// herda pagina e limite e acrescenta o filtro por status
export class ListarOrcamentosQueryDto extends PaginacaoQueryDto {
  @IsOptional()
  @IsIn(STATUS_ORCAMENTO, {
    message: 'status deve ser pendente, aprovado ou rejeitado',
  })
  status?: StatusOrcamento;
}
