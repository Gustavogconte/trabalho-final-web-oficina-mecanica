import type { Metadata } from "next"
import { DetalheAgendamentoScreen } from "@/modules/agendamentos"

export const metadata: Metadata = {
  title: "Agendamento",
}

type DetalheAgendamentoPageProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ aviso?: string | string[] }>
}

export default async function DetalheAgendamentoPage({
  params,
  searchParams,
}: DetalheAgendamentoPageProps) {
  const { id } = await params
  const { aviso } = await searchParams
  return <DetalheAgendamentoScreen id={id} aviso={typeof aviso === "string" ? aviso : undefined} />
}
