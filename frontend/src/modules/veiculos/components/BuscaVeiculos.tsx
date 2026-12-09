import Form from "next/form"
import Link from "next/link"
import { BuscaVeiculosProps } from "../types/veiculos"

/** O Form do Next leva a busca para a URL (/veiculos?busca=...), sem precisar de JavaScript próprio. */
export default function BuscaVeiculos({ busca }: BuscaVeiculosProps) {
  return (
    <Form
      action="/veiculos"
      role="search"
      aria-label="Buscar veículos"
      className="mt-6 flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-4 sm:flex-row sm:items-end dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="flex flex-1 flex-col gap-1">
        <label htmlFor="busca" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
          Placa ou modelo
        </label>
        <input
          id="busca"
          name="busca"
          type="search"
          defaultValue={busca ?? ""}
          maxLength={80}
          placeholder="Ex.: ABC1D23 ou Onix"
          className="h-11 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:ring-zinc-800"
        />
      </div>
      <div className="flex items-center gap-3">
        <button
          type="submit"
          className="flex-1 rounded-md bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-zinc-700 sm:flex-none dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          Buscar
        </button>
        {busca ? (
          <Link
            href="/veiculos"
            className="text-sm font-medium text-zinc-600 underline underline-offset-4 dark:text-zinc-400"
          >
            Limpar
          </Link>
        ) : null}
      </div>
    </Form>
  )
}
