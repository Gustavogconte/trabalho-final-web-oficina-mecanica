"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { startTransition } from "react"
import { ErroAgendamentosProps } from "../types/agendamentos"

/** Tela do error.tsx: a API caiu ou respondeu fora do formato esperado. */
export default function ErroAgendamentos({ erro, reset }: ErroAgendamentosProps) {
  const router = useRouter()

  function tentarDeNovo() {
    // o refresh busca os dados de novo no servidor e o reset volta a mostrar a página
    startTransition(() => {
      router.refresh()
      reset()
    })
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6">
      <div
        role="alert"
        className="rounded-xl border border-red-200 bg-white p-6 text-center shadow-sm dark:border-red-900 dark:bg-zinc-900"
      >
        <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          Não foi possível carregar esta página
        </h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Os dados dos agendamentos não chegaram da API. Confira se ela está no ar e tente de novo.
        </p>
        {erro.digest ? (
          <p className="mt-2 text-xs text-zinc-500">Código do erro: {erro.digest}</p>
        ) : null}
        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={tentarDeNovo}
            className="rounded-md bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            Tentar de novo
          </button>
          <Link
            href="/painel"
            className="rounded-md px-4 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Voltar ao painel
          </Link>
        </div>
      </div>
    </div>
  )
}
