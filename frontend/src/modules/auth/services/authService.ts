"use server"

import { redirect } from "next/navigation"
import { type EstadoAcao, falhaDaApi, falhaDeValidacao } from "@/lib/acoes"
import { api } from "@/lib/api"
import { ApiError } from "@/lib/api-error"
import {
  type CadastroEntrada,
  cadastroSchema,
  type LoginEntrada,
  loginRespostaSchema,
  loginSchema,
  usuarioSchema,
} from "@/lib/schemas/auth"
import { encerrarSessao, salvarToken } from "@/lib/sessao"

const DESTINO_PADRAO = "/painel"

/**
 * Aceita só caminhos internos. "//site" e "/\site" começam com barra,
 * mas o navegador os trata como outro domínio, por isso são recusados.
 */
function destinoSeguro(destino: unknown) {
  if (typeof destino !== "string") {
    return DESTINO_PADRAO
  }
  if (!destino.startsWith("/") || destino.startsWith("//") || destino.startsWith("/\\")) {
    return DESTINO_PADRAO
  }
  return destino
}

async function autenticar(credenciais: LoginEntrada) {
  const { token } = await api("/auth/login", loginRespostaSchema, {
    metodo: "POST",
    corpo: credenciais,
    autenticado: false,
  })
  await salvarToken(token)
}

export async function entrar(
  _estado: EstadoAcao,
  entrada: { dados: LoginEntrada; destino?: string }
): Promise<EstadoAcao> {
  const validacao = loginSchema.safeParse(entrada?.dados)
  if (!validacao.success) {
    return falhaDeValidacao(validacao.error)
  }

  try {
    await autenticar(validacao.data)
  } catch (erro) {
    return falhaDaApi(erro)
  }

  redirect(destinoSeguro(entrada?.destino))
}

export async function cadastrar(
  _estado: EstadoAcao,
  dados: CadastroEntrada
): Promise<EstadoAcao> {
  const validacao = cadastroSchema.safeParse(dados)
  if (!validacao.success) {
    return falhaDeValidacao(validacao.error)
  }

  const { nome, email, telefone, senha, endereco } = validacao.data
  try {
    await api("/auth/cadastro", usuarioSchema, {
      metodo: "POST",
      corpo: { nome, email, senha, endereco, ...(telefone ? { telefone } : {}) },
      autenticado: false,
    })
  } catch (erro) {
    return falhaDaApi(erro)
  }

  try {
    await autenticar({ email, senha })
  } catch (erro) {
    if (!(erro instanceof ApiError)) {
      throw erro
    }
    return {
      ok: true,
      mensagem: "Sua conta foi criada, mas não foi possível entrar agora. Use a tela de login.",
    }
  }

  redirect(DESTINO_PADRAO)
}

export async function sair(): Promise<void> {
  await encerrarSessao()
  redirect("/login")
}
