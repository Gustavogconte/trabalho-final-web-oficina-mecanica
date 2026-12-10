import Link from "next/link"
import { MolduraAuthProps } from "../types/auth"

/** Estrutura comum das telas de login e cadastro. */
export default function MolduraAuth({ titulo, descricao, rodape, larga = false, children }: MolduraAuthProps) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-zinc-50 px-4 py-10 dark:bg-zinc-950">
      <div className={`w-full ${larga ? "max-w-xl" : "max-w-md"}`}>
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <span aria-hidden="true">&larr;</span> Página inicial
        </Link>

        <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-medium uppercase tracking-widest text-zinc-500">
            Oficina Mecânica
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            {titulo}
          </h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{descricao}</p>

          <div className="mt-6">{children}</div>
        </section>

        <p className="mt-6 text-center text-sm text-zinc-600 dark:text-zinc-400">{rodape}</p>
      </div>
    </main>
  )
}
