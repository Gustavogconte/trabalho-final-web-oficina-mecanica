import type { Metadata } from "next"
import { NovoUsuarioScreen } from "@/modules/usuarios"

export const metadata: Metadata = { title: "Novo usuário" }

export default function NovoUsuarioPage() {
  return <NovoUsuarioScreen />
}
