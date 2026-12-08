import { PaginacaoQueryDto } from './dto/paginacao-query.dto';

// monta a lista paginada no formato do contrato: { itens, meta }
export function montarPagina<T>(
  itens: T[],
  total: number,
  query: PaginacaoQueryDto,
) {
  return {
    itens,
    meta: {
      total,
      pagina: query.pagina,
      limite: query.limite,
      totalPaginas: Math.ceil(total / query.limite),
    },
  };
}
