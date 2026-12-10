import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { EditarUsuarioScreen } from "@/modules/usuarios"

export const metadata: Metadata = { title: "Usuário" }

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ aviso?: string | string[] }> }

export default async function UsuarioPage({ params, searchParams }: Props) {
  const { id } = await params
  const { aviso } = await searchParams
  if (!/^[1-9]\d*$/.test(id)) notFound()
  return <EditarUsuarioScreen id={Number(id)} aviso={typeof aviso === "string" ? aviso : undefined} />
}
