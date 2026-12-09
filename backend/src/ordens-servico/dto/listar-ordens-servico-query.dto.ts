import { IsIn, IsOptional } from 'class-validator';
import { PaginacaoQueryDto } from '../../comum/dto/paginacao-query.dto';
import {
  STATUS_ORDEM_SERVICO,
  type StatusOrdemServico,
} from '../ordem-servico.entity';

// herda pagina e limite e acrescenta o filtro por status
export class ListarOrdensServicoQueryDto extends PaginacaoQueryDto {
  @IsOptional()
  @IsIn(STATUS_ORDEM_SERVICO, {
    message:
      'status deve ser aberta, em_diagnostico, aguardando_aprovacao, aprovada, em_execucao, concluida ou cancelada',
  })
  status?: StatusOrdemServico;
}
