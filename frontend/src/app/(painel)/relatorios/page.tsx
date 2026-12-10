import type { Metadata } from "next"
import { RelatoriosScreen } from "@/modules/relatorios"

export const metadata: Metadata = { title: "Relatórios" }

export default function RelatoriosPage() {
  return <RelatoriosScreen />
}
