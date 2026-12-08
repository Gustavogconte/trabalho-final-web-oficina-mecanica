import { BotaoEnviarProps } from "../types/auth"

export default function BotaoEnviar({ enviando, rotulo, rotuloEnviando }: BotaoEnviarProps) {
  return (
    <button
      type="submit"
      disabled={enviando}
      aria-busy={enviando}
      className="w-full rounded-md bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
    >
      {enviando ? rotuloEnviando : rotulo}
    </button>
  )
}
