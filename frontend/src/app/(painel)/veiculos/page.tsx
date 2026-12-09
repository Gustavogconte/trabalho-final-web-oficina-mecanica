import type { Metadata } from "next"
import { VeiculosScreen } from "@/modules/veiculos"

export const metadata: Metadata = {
  title: "Veículos",
}

type VeiculosPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function VeiculosPage({ searchParams }: VeiculosPageProps) {
  return <VeiculosScreen parametros={await searchParams} />
}
