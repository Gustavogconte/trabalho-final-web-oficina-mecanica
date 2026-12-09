import Link from "next/link"
import { CabecalhoPaginaProps } from "../types/agendamentos"

export default function CabecalhoPagina({ titulo, descricao, voltar, acao }: CabecalhoPaginaProps) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {voltar ? (
          <Link
            href={voltar.href}
            className="text-sm font-medium text-zinc-600 underline-offset-4 hover:underline dark:text-zinc-400"
          >
            ← {voltar.rotulo}
          </Link>
        ) : null}
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-100">
          {titulo}
        </h1>
        {descricao ? (
          <p className="mt-2 max-w-2xl text-sm text-zinc-600 sm:text-base dark:text-zinc-400">
            {descricao}
          </p>
        ) : null}
      </div>
      {acao ? <div className="shrink-0">{acao}</div> : null}
    </header>
  )
}
