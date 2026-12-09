import { notFound } from "next/navigation"
import { OrcamentoDetalheScreen } from "@/modules/orcamentos"

export default async function OrcamentoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const numero = Number(id)
  if (!Number.isInteger(numero) || numero < 1) notFound()
  return <OrcamentoDetalheScreen id={numero} />
}
