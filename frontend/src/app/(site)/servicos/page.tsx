import type { Metadata } from "next"
import { ServicosScreen } from "@/modules/site"

export const metadata: Metadata = { title: "Serviços", description: "Acompanhe agendamentos, diagnósticos, orçamentos e histórico de serviços." }

export default function ServicosPage() {
  return <ServicosScreen />
}
