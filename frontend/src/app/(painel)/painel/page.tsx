import type { Metadata } from "next"
import { PainelScreen } from "@/modules/painel"

export const metadata: Metadata = {
  title: "Painel",
}

export default function PainelPage() {
  return <PainelScreen />
}
