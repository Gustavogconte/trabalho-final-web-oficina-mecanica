import type { Metadata } from "next"
import { AgendamentosScreen } from "@/modules/agendamentos"

export const metadata: Metadata = {
  title: "Agendamentos",
}

type AgendamentosPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function AgendamentosPage({ searchParams }: AgendamentosPageProps) {
  return <AgendamentosScreen parametros={await searchParams} />
}
