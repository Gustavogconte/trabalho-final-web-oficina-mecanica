import type { Metadata } from "next"
import { HistoricoVeiculoScreen } from "@/modules/veiculos"

export const metadata: Metadata = {
  title: "Histórico de manutenções",
}

type HistoricoVeiculoPageProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ pagina?: string | string[] }>
}

export default async function HistoricoVeiculoPage({ params, searchParams }: HistoricoVeiculoPageProps) {
  const { id } = await params
  const { pagina } = await searchParams
  return <HistoricoVeiculoScreen id={id} pagina={typeof pagina === "string" ? pagina : undefined} />
}
