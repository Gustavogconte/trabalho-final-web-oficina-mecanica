import type { Metadata } from "next"
import { NovoAgendamentoScreen } from "@/modules/agendamentos"

export const metadata: Metadata = {
  title: "Novo agendamento",
}

type NovoAgendamentoPageProps = {
  searchParams: Promise<{ veiculoId?: string | string[] }>
}

export default async function NovoAgendamentoPage({ searchParams }: NovoAgendamentoPageProps) {
  const { veiculoId } = await searchParams
  return <NovoAgendamentoScreen veiculoId={typeof veiculoId === "string" ? veiculoId : undefined} />
}
