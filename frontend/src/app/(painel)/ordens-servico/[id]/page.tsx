import { notFound } from "next/navigation"
import { OrdemServicoScreen } from "@/modules/ordens-servico"

export default async function OrdemServicoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const numero = Number(id)
  if (!Number.isInteger(numero) || numero < 1) notFound()
  return <OrdemServicoScreen id={numero} />
}
