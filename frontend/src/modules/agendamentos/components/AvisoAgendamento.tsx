import type { StatusAgendamento } from "@/lib/schemas/agendamentos"
import { AvisoAgendamentoProps } from "../types/agendamentos"

const MENSAGENS: Partial<Record<StatusAgendamento, string>> = {
  solicitado: "Pedido enviado. A oficina vai confirmar o horário e definir o mecânico responsável.",
  confirmado: "Agendamento confirmado. A ordem de serviço foi aberta para o mecânico escolhido.",
  cancelado: "Agendamento cancelado.",
}

/** Resultado da última ação; só aparece se ainda combina com o status atual. */
export default function AvisoAgendamento({ aviso, status }: AvisoAgendamentoProps) {
  const mensagem = aviso === status ? MENSAGENS[status] : undefined
  if (!mensagem) {
    return null
  }

  return (
    <p
      role="status"
      className="mt-6 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200"
    >
      {mensagem}
    </p>
  )
}
