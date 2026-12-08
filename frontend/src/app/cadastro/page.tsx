import type { Metadata } from "next"
import { CadastroScreen } from "@/modules/auth"

export const metadata: Metadata = {
  title: "Criar conta",
}

export default function CadastroPage() {
  return <CadastroScreen />
}
