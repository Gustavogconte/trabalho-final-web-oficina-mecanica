import type { StatusAgendamento } from "@/lib/schemas/agendamentos"
import { ROTULOS_STATUS } from "../services/formatacao"
import { SeloStatusProps } from "../types/agendamentos"

// também usadas nos horários do calendário
export const CORES_STATUS: Record<StatusAgendamento, string> = {
  solicitado: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  confirmado: "bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200",
  cancelado: "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  concluido: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
}

export default function SeloStatus({ status }: SeloStatusProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${CORES_STATUS[status]}`}
    >
      {ROTULOS_STATUS[status]}
    </span>
  )
}
