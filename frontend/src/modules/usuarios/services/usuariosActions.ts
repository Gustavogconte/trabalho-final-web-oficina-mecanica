"use server"

import { redirect } from "next/navigation"
import { z } from "zod"
import { type EstadoAcao, falhaDaApi, falhaDeValidacao } from "@/lib/acoes"
import { api } from "@/lib/api"
import { edicaoUsuarioSchema, novoUsuarioSchema, usuarioAdminSchema } from "@/lib/schemas/usuarios"

const idSchema = z.number().int().positive()

// os dados vêm do navegador: o mesmo schema do formulário roda de novo aqui
export async function criarUsuario(_estado: EstadoAcao, dados: unknown): Promise<EstadoAcao> {
  const validacao = novoUsuarioSchema.safeParse(dados)
  if (!validacao.success) return falhaDeValidacao(validacao.error)
  const { nome, email, telefone, papel, senha } = validacao.data
  let id: number
  try {
    const criado = await api("/usuarios", usuarioAdminSchema, {
      metodo: "POST",
      corpo: { nome, email, senha, papel, ...(telefone ? { telefone } : {}) },
    })
    id = criado.id
  } catch (erro) { return falhaDaApi(erro) }
  redirect(`/usuarios/${id}?aviso=criado`)
}

export async function atualizarUsuario(id: number, _estado: EstadoAcao, dados: unknown): Promise<EstadoAcao> {
  const validId = idSchema.safeParse(id)
  const validacao = edicaoUsuarioSchema.safeParse(dados)
  if (!validId.success) return { ok: false, mensagem: "Usuário inválido." }
  if (!validacao.success) return falhaDeValidacao(validacao.error)
  try {
    await api(`/usuarios/${validId.data}`, usuarioAdminSchema, { metodo: "PATCH", corpo: validacao.data })
  } catch (erro) { return falhaDaApi(erro) }
  redirect(`/usuarios/${validId.data}?aviso=atualizado`)
}

export async function mudarStatusUsuario(id: number, ativo: boolean): Promise<EstadoAcao> {
  const validId = idSchema.safeParse(id)
  if (!validId.success || typeof ativo !== "boolean") return { ok: false, mensagem: "Pedido inválido." }
  try {
    await api(`/usuarios/${validId.data}/status`, usuarioAdminSchema, { metodo: "PATCH", corpo: { ativo } })
  } catch (erro) { return falhaDaApi(erro) }
  redirect(`/usuarios/${validId.data}?aviso=${ativo ? "ativado" : "desativado"}`)
}
