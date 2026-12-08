import Link from "next/link"

/** Tela do not-found.tsx de /agendamentos/[id]. */
export default function AgendamentoNaoEncontrado() {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6">
      <div className="rounded-xl border border-zinc-200 bg-white p-6 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          Agendamento não encontrado
        </h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Ele não existe ou não pertence à sua conta.
        </p>
        <Link
          href="/agendamentos"
          className="mt-5 inline-block rounded-md bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          Voltar aos agendamentos
        </Link>
      </div>
    </div>
  )
}
