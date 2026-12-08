import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { cache } from "react"
import { api, COOKIE_TOKEN } from "./api"
import { ApiError } from "./api-error"
import { type Papel, type UsuarioSessao, usuarioSessaoSchema } from "./schemas/auth"

/** Mesma validade do JWT emitido pela API. */
const VALIDADE_EM_SEGUNDOS = 60 * 60

export async function obterToken(): Promise<string | undefined> {
  const cookieStore = await cookies()
  return cookieStore.get(COOKIE_TOKEN)?.value
}

/** Grava o token. Só funciona dentro de Server Action ou Route Handler. */
export async function salvarToken(token: string): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.set(COOKIE_TOKEN, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: VALIDADE_EM_SEGUNDOS,
    path: "/",
  })
}

/** Apaga o token. Só funciona dentro de Server Action ou Route Handler. */
export async function encerrarSessao(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete(COOKIE_TOKEN)
}

/**
 * Usuário do token atual, consultado em GET /auth/perfil.
 * Devolve null sem token ou com token recusado (401).
 * O cache do React evita repetir a consulta no layout e na página da mesma requisição.
 */
export const obterUsuarioLogado = cache(async (): Promise<UsuarioSessao | null> => {
  const token = await obterToken()
  if (!token) {
    return null
  }
  try {
    return await api("/auth/perfil", usuarioSessaoSchema)
  } catch (erro) {
    if (erro instanceof ApiError && erro.status === 401) {
      return null
    }
    throw erro
  }
})

/**
 * Garante um usuário logado e, se informados, um dos papéis.
 * Sem sessão vai para /login; papel sem acesso vai para /painel.
 */
export async function exigirUsuario(...papeis: Papel[]): Promise<UsuarioSessao> {
  const usuario = await obterUsuarioLogado()
  if (!usuario) {
    redirect("/login")
  }
  if (papeis.length > 0 && !papeis.includes(usuario.papel)) {
    redirect("/painel")
  }
  return usuario
}
