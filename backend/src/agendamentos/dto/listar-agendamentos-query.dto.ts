import { IsIn, IsISO8601, IsOptional, Matches } from 'class-validator';
import { PaginacaoQueryDto } from '../../comum/dto/paginacao-query.dto';
import {
  STATUS_AGENDAMENTO,
  type StatusAgendamento,
} from '../agendamento.entity';

// herda pagina e limite e acrescenta os filtros da lista
export class ListarAgendamentosQueryDto extends PaginacaoQueryDto {
  @IsOptional()
  @IsIn(STATUS_AGENDAMENTO, {
    message: 'status deve ser solicitado, confirmado, cancelado ou concluido',
  })
  status?: StatusAgendamento;

  // um dia do calendário; strict recusa datas que não existem, como 2026-02-30
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'data deve estar no formato AAAA-MM-DD',
  })
  @IsISO8601({ strict: true }, { message: 'data deve ser uma data válida' })
  data?: string;

  // um mês inteiro, para o calendário; se vier junto com data, vale a data
  @IsOptional()
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, {
    message: 'mes deve estar no formato AAAA-MM',
  })
  mes?: string;
}
