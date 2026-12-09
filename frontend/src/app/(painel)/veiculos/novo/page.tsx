import type { Metadata } from "next"
import { NovoVeiculoScreen } from "@/modules/veiculos"

export const metadata: Metadata = {
  title: "Cadastrar veículo",
}

export default function NovoVeiculoPage() {
  return <NovoVeiculoScreen />
}
