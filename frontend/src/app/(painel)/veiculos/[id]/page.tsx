import type { Metadata } from "next"
import { DetalheVeiculoScreen } from "@/modules/veiculos"

export const metadata: Metadata = {
  title: "Veículo",
}

type DetalheVeiculoPageProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ aviso?: string | string[] }>
}

export default async function DetalheVeiculoPage({ params, searchParams }: DetalheVeiculoPageProps) {
  const { id } = await params
  const { aviso } = await searchParams
  return <DetalheVeiculoScreen id={id} aviso={typeof aviso === "string" ? aviso : undefined} />
}
