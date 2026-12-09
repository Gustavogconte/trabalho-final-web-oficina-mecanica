import { rotulo } from "../services/formatacao"
import { SeloStatusProps } from "../types/veiculos"

// verde para o que terminou bem, vermelho para o que parou, âmbar para o que espera alguém
const CORES: Record<string, string> = {
  concluida: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
  aprovado: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
  cancelada: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
  rejeitado: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
  aguardando_aprovacao: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
  pendente: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
}

/** Status da OS ou do orçamento; os que estão em andamento ficam em azul. */
export default function SeloStatus({ status }: SeloStatusProps) {
  const cor = CORES[status] ?? "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200"
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${cor}`}>{rotulo(status)}</span>
}
