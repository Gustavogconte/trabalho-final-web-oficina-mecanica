import { BadgeStatusProps, Status } from "../types/comum"

// texto 800 sobre fundo 100: contraste acima de 6:1 em todas as cores
const STATUS: Record<Status, { rotulo: string; cor: string }> = {
  // agendamento
  solicitado: { rotulo: "Solicitado", cor: "bg-amber-100 text-amber-800 ring-amber-300" },
  confirmado: { rotulo: "Confirmado", cor: "bg-sky-100 text-sky-800 ring-sky-300" },
  cancelado: { rotulo: "Cancelado", cor: "bg-red-100 text-red-800 ring-red-300" },
  concluido: { rotulo: "Concluído", cor: "bg-emerald-100 text-emerald-800 ring-emerald-300" },
  // ordem de serviço
  aberta: { rotulo: "Aberta", cor: "bg-zinc-100 text-zinc-800 ring-zinc-300" },
  em_diagnostico: { rotulo: "Em diagnóstico", cor: "bg-violet-100 text-violet-800 ring-violet-300" },
  aguardando_aprovacao: { rotulo: "Aguardando aprovação", cor: "bg-amber-100 text-amber-800 ring-amber-300" },
  aprovada: { rotulo: "Aprovada", cor: "bg-teal-100 text-teal-800 ring-teal-300" },
  em_execucao: { rotulo: "Em execução", cor: "bg-blue-100 text-blue-800 ring-blue-300" },
  concluida: { rotulo: "Concluída", cor: "bg-emerald-100 text-emerald-800 ring-emerald-300" },
  cancelada: { rotulo: "Cancelada", cor: "bg-red-100 text-red-800 ring-red-300" },
  // orçamento
  pendente: { rotulo: "Pendente", cor: "bg-orange-100 text-orange-800 ring-orange-300" },
  aprovado: { rotulo: "Aprovado", cor: "bg-emerald-100 text-emerald-800 ring-emerald-300" },
  rejeitado: { rotulo: "Rejeitado", cor: "bg-red-100 text-red-800 ring-red-300" },
}

/** Rótulo em português de um status (usado também nos relatórios). */
export function rotuloDoStatus(status: string) {
  return STATUS[status as Status]?.rotulo ?? status
}

/** Status de agendamento, OS ou orçamento com rótulo em português. */
export default function BadgeStatus({ status }: BadgeStatusProps) {
  const { rotulo, cor } = STATUS[status] ?? { rotulo: status, cor: "bg-zinc-100 text-zinc-800 ring-zinc-300" }

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${cor}`}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {rotulo}
    </span>
  )
}