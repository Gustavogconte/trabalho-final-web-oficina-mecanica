"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { type FormEvent, useTransition } from "react"
import { STATUS_AGENDAMENTO, statusAgendamentoSchema } from "@/lib/schemas/agendamentos"
import { hrefDaLista, ROTULOS_STATUS } from "../services/formatacao"
import { FiltrosAgendamentosProps } from "../types/agendamentos"

const CLASSE_CAMPO =
  "h-11 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:ring-zinc-800"

/** Os filtros ficam na URL: dá para recarregar, voltar e compartilhar a lista filtrada. */
export default function FiltrosAgendamentos({ status, data }: FiltrosAgendamentosProps) {
  const router = useRouter()
  const [pendente, iniciarTransicao] = useTransition()

  function filtrar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const campos = new FormData(evento.currentTarget)
    const statusEscolhido = statusAgendamentoSchema.safeParse(campos.get("status"))
    const dataEscolhida = String(campos.get("data") ?? "")
    // filtro novo sempre volta para a primeira página
    iniciarTransicao(() => {
      router.push(
        hrefDaLista({
          status: statusEscolhido.success ? statusEscolhido.data : undefined,
          data: dataEscolhida || undefined,
        })
      )
    })
  }

  return (
    <form
      action="/agendamentos"
      onSubmit={filtrar}
      role="search"
      aria-label="Filtrar agendamentos"
      className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-zinc-200 bg-white p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end dark:border-zinc-800 dark:bg-zinc-900"
    >
      <input type="hidden" name="visao" value="lista" />
      <div className="flex flex-col gap-1">
        <label htmlFor="filtro-status" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
          Status
        </label>
        <select id="filtro-status" name="status" defaultValue={status ?? ""} className={CLASSE_CAMPO}>
          <option value="">Todos</option>
          {STATUS_AGENDAMENTO.map((opcao) => (
            <option key={opcao} value={opcao}>
              {ROTULOS_STATUS[opcao]}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="filtro-data" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
          Data
        </label>
        <input id="filtro-data" name="data" type="date" defaultValue={data ?? ""} className={CLASSE_CAMPO} />
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pendente}
          aria-busy={pendente}
          className="flex-1 rounded-md bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-zinc-700 disabled:opacity-60 sm:flex-none dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {pendente ? "Filtrando..." : "Filtrar"}
        </button>
        {status || data ? (
          <Link
            href={hrefDaLista({})}
            className="text-sm font-medium text-zinc-600 underline underline-offset-4 dark:text-zinc-400"
          >
            Limpar
          </Link>
        ) : null}
      </div>
    </form>
  )
}
