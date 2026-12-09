import type { Metadata } from "next"
import { SobreScreen } from "@/modules/site"

export const metadata: Metadata = { title: "Sobre", description: "Saiba como o sistema organiza o atendimento da oficina, dos agendamentos ao histórico." }

export default function SobrePage() {
  return <SobreScreen />
}
