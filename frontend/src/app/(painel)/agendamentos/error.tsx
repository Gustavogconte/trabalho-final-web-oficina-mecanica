"use client"

// import direto do arquivo: o index do módulo também exporta telas que só rodam no servidor
import ErroAgendamentos from "@/modules/agendamentos/components/ErroAgendamentos"

export default function ErroAgendamentosPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return <ErroAgendamentos erro={error} reset={reset} />
}
