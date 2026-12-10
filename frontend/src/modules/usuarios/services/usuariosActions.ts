"use server"

import { redirect } from "next/navigation"
import { z } from "zod"
import { type EstadoAcao, falhaDaApi, falhaDeValidacao } from "@/lib/acoes"
import { api } from "@/lib/api"
import {
  dadosUsuarioSchema,
  enderecoUsuarioSchema,
  novaSenhaSchema,
  novoUsuarioSchema,
  usuarioAdminSchema,
} from "@/lib/schemas/usuarios"

const idSchema = z.number().int().positive()

// os dados vêm do navegador: o mesmo schema do formulário roda de novo aqui
export async function criarUsuario(_estado: EstadoAcao, dados: unknown): Promise<EstadoAcao> {
  const validacao = novoUsuarioSchema.safeParse(dados)
  if (!validacao.success) return falhaDeValidacao(validacao.error)
  const { nome, email, telefone, papel, senha, endereco } = validacao.data
  let id: number
  try {
    const criado = await api("/usuarios", usuarioAdminSchema, {
      metodo: "POST",
      corpo: {
        nome,
        email,
        senha,
        papel,
        ...(telefone ? { telefone } : {}),
        // só o cliente leva endereço
        ...(papel === "cliente" && endereco ? { endereco } : {}),
      },
    })
    id = criado.id
  } catch (erro) { return falhaDaApi(erro) }
  redirect(`/usuarios/${id}?aviso=criado`)
}

/** Manda uma seção da tela para PATCH /usuarios/:id e volta com o aviso. */
async function salvarSecao(id: number, corpo: object, aviso: string): Promise<EstadoAcao> {
  const validId = idSchema.safeParse(id)
  if (!validId.success) return { ok: false, mensagem: "Usuário inválido." }
  try {
    await api(`/usuarios/${validId.data}`, usuarioAdminSchema, { metodo: "PATCH", corpo })
  } catch (erro) { return falhaDaApi(erro) }
  redirect(`/usuarios/${validId.data}?aviso=${aviso}`)
}

export async function atualizarDadosUsuario(id: number, _estado: EstadoAcao, dados: unknown): Promise<EstadoAcao> {
  const validacao = dadosUsuarioSchema.safeParse(dados)
  if (!validacao.success) return falhaDeValidacao(validacao.error)
  return salvarSecao(id, validacao.data, "atualizado")
}

export async function atualizarEnderecoUsuario(id: number, _estado: EstadoAcao, dados: unknown): Promise<EstadoAcao> {
  const validacao = enderecoUsuarioSchema.safeParse(dados)
  if (!validacao.success) return falhaDeValidacao(validacao.error)
  return salvarSecao(id, validacao.data, "endereco")
}

export async function redefinirSenhaUsuario(id: number, _estado: EstadoAcao, dados: unknown): Promise<EstadoAcao> {
  const validId = idSchema.safeParse(id)
  const validacao = novaSenhaSchema.safeParse(dados)
  if (!validId.success) return { ok: false, mensagem: "Usuário inválido." }
  if (!validacao.success) return falhaDeValidacao(validacao.error)
  try {
    // 204: a API não devolve nada
    await api(`/usuarios/${validId.data}/senha`, z.void(), {
      metodo: "PATCH",
      corpo: { senha: validacao.data.senha },
    })
  } catch (erro) { return falhaDaApi(erro) }
  redirect(`/usuarios/${validId.data}?aviso=senha`)
}

export async function mudarStatusUsuario(id: number, ativo: boolean): Promise<EstadoAcao> {
  const validId = idSchema.safeParse(id)
  if (!validId.success || typeof ativo !== "boolean") return { ok: false, mensagem: "Pedido inválido." }
  try {
    await api(`/usuarios/${validId.data}/status`, usuarioAdminSchema, { metodo: "PATCH", corpo: { ativo } })
  } catch (erro) { return falhaDaApi(erro) }
  redirect(`/usuarios/${validId.data}?aviso=${ativo ? "ativado" : "desativado"}`)
}
