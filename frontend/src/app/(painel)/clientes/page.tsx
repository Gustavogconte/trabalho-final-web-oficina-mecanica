import type { Metadata } from "next"
import { ClientesScreen } from "@/modules/relatorios"

export const metadata: Metadata = { title: "Clientes" }

export default async function ClientesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <ClientesScreen parametros={await searchParams} />
}
