import Link from "next/link"
import { hrefDaLista } from "../services/formatacao"
import { PaginacaoVeiculosProps } from "../types/veiculos"

const CLASSE_LINK =
  "rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"

/** A página fica na URL junto com a busca, então trocar de página não perde o filtro. */
export default function PaginacaoVeiculos({ busca, pagina, totalPaginas }: PaginacaoVeiculosProps) {
  if (totalPaginas <= 1) {
    return null
  }

  return (
    <nav aria-label="Paginação" className="mt-6 flex items-center justify-between gap-3">
      {pagina > 1 ? (
        <Link href={hrefDaLista(busca, pagina - 1)} className={CLASSE_LINK}>
          ← Anterior
        </Link>
      ) : (
        <span />
      )}
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Página {pagina} de {totalPaginas}
      </p>
      {pagina < totalPaginas ? (
        <Link href={hrefDaLista(busca, pagina + 1)} className={CLASSE_LINK}>
          Próxima →
        </Link>
      ) : (
        <span />
      )}
    </nav>
  )
}
