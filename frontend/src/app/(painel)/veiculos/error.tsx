"use client"

// import direto do arquivo: o index do módulo também exporta telas que só rodam no servidor
import ErroVeiculos from "@/modules/veiculos/components/ErroVeiculos"

export default function ErroVeiculosPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return <ErroVeiculos erro={error} reset={reset} />
}
