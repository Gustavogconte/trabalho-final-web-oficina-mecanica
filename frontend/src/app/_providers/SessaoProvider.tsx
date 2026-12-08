"use client"

import { createContext, type ReactNode, useContext } from "react"
import type { UsuarioSessao } from "@/lib/schemas/auth"

/** Nome e papel do usuário logado, sem o token (que fica só no cookie httpOnly). */
const SessaoContext = createContext<UsuarioSessao | null>(null)

type SessaoProviderProps = {
  usuario: UsuarioSessao
  children: ReactNode
}

export default function SessaoProvider({ usuario, children }: SessaoProviderProps) {
  return <SessaoContext value={usuario}>{children}</SessaoContext>
}

export function useSessao(): UsuarioSessao {
  const usuario = useContext(SessaoContext)
  if (!usuario) {
    throw new Error("useSessao() precisa ser usado dentro do SessaoProvider (área logada).")
  }
  return usuario
}
