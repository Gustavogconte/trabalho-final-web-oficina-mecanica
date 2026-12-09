import LinkBotao from "./LinkBotao"

/** Tela do not-found.tsx de /veiculos/[id]. */
export default function VeiculoNaoEncontrado() {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6">
      <div className="rounded-xl border border-zinc-200 bg-white p-6 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Veículo não encontrado</h1>
        <p className="mt-2 mb-5 text-sm text-zinc-600 dark:text-zinc-400">
          Ele não existe, foi removido ou não pertence à sua conta.
        </p>
        <LinkBotao href="/veiculos">Voltar aos veículos</LinkBotao>
      </div>
    </div>
  )
}
