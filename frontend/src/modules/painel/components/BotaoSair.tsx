"use client"

import { useFormStatus } from "react-dom"
import { sair } from "@/modules/auth/services/authService"

function BotaoEnviarSair() {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-60 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
    >
      {pending ? "Saindo..." : "Sair"}
    </button>
  )
}

/** Apaga o cookie da sessão (Server Action) e volta para /login. */
export default function BotaoSair() {
  return (
    <form action={sair}>
      <BotaoEnviarSair />
    </form>
  )
}
