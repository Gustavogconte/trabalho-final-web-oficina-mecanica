import type { Metadata } from "next"
import { UsuariosScreen } from "@/modules/usuarios"

export const metadata: Metadata = { title: "Usuários" }

export default async function UsuariosPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <UsuariosScreen parametros={await searchParams} />
}
