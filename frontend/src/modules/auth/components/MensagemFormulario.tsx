import { MensagemFormularioProps } from "../types/auth"

/** Mostra a mensagem devolvida pela Server Action (por exemplo, o 401 ou o 409 da API). */
export default function MensagemFormulario({ estado }: MensagemFormularioProps) {
  if (!estado.mensagem) {
    return null
  }

  if (estado.ok) {
    return (
      <p
        role="status"
        className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200"
      >
        {estado.mensagem}
      </p>
    )
  }

  return (
    <p
      role="alert"
      className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
    >
      {estado.mensagem}
    </p>
  )
}
