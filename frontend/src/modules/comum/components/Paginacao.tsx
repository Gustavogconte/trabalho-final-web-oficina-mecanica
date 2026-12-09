import Link from "next/link"
import { classeBotao } from "../services/estilos"
import { PaginacaoProps } from "../types/comum"

/** Endereço de uma página mantendo os outros filtros; a página 1 fica fora da URL. */
function hrefDaPagina(caminho: string, parametros: PaginacaoProps["parametros"], pagina: number) {
  const busca = new URLSearchParams()
  for (const [chave, valor] of Object.entries(parametros ?? {})) {
    if (chave === "pagina" || valor === undefined) {
      continue
    }
    for (const item of Array.isArray(valor) ? valor : [valor]) {
      busca.append(chave, item)
    }
  }
  if (pagina > 1) {
    busca.set("pagina", String(pagina))
  }
  const consulta = busca.toString()
  return consulta ? `${caminho}?${consulta}` : caminho
}

export default function Paginacao({ pagina, totalPaginas, caminho, parametros }: PaginacaoProps) {
  if (totalPaginas <= 1) {
    return null
  }

  return (
    <nav aria-label="Paginação" className="mt-6 flex items-center justify-between gap-3">
      {pagina > 1 ? (
        <Link href={hrefDaPagina(caminho, parametros, pagina - 1)} className={classeBotao("secundario")}>
          <span aria-hidden="true">←</span> Anterior
        </Link>
      ) : (
        <span />
      )}
      <p className="text-sm text-zinc-600" aria-current="page">
        Página {pagina} de {totalPaginas}
      </p>
      {pagina < totalPaginas ? (
        <Link href={hrefDaPagina(caminho, parametros, pagina + 1)} className={classeBotao("secundario")}>
          Próxima <span aria-hidden="true">→</span>
        </Link>
      ) : (
        <span />
      )}
    </nav>
  )
}