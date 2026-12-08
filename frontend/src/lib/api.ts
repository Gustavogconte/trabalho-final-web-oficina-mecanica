import { cookies } from "next/headers"
import { z } from "zod"
import { ApiError } from "./api-error"
import { envelopeErroSchema, envelopeSucessoSchema } from "./schemas/comum"

/** Nome do cookie httpOnly que guarda o token JWT. */
export const COOKIE_TOKEN = "oficina_token"

type MetodoHttp = "GET" | "POST" | "PATCH" | "DELETE"

type OpcoesApi = {
  metodo?: MetodoHttp
  corpo?: unknown
  /** Padrão true: envia o token do cookie no cabeçalho Authorization. */
  autenticado?: boolean
}

const MENSAGENS_POR_STATUS: Record<number, string> = {
  400: "Dados inválidos.",
  401: "Sua sessão expirou. Entre novamente.",
  403: "Você não tem permissão para esta ação.",
  404: "Registro não encontrado.",
  409: "A operação conflita com uma regra do sistema.",
  429: "Muitas tentativas. Aguarde um pouco e tente de novo.",
}

function montarUrl(caminho: string) {
  const base = process.env.API_URL
  if (!base) {
    throw new Error("A variável API_URL não está definida no .env.local do front-end.")
  }
  return `${base.replace(/\/+$/, "")}${caminho}`
}

async function lerJson(resposta: Response): Promise<unknown> {
  try {
    return await resposta.json()
  } catch {
    return null
  }
}

async function criarErro(resposta: Response) {
  const envelope = envelopeErroSchema.safeParse(await lerJson(resposta))
  if (envelope.success) {
    const { mensagem, detalhes } = envelope.data.erro
    return new ApiError(resposta.status, mensagem, detalhes)
  }
  const mensagem =
    MENSAGENS_POR_STATUS[resposta.status] ?? "Erro inesperado na API. Tente novamente."
  return new ApiError(resposta.status, mensagem)
}

/**
 * Chama a API NestJS a partir do servidor do Next (Server Components e Server Actions).
 * Devolve `dados` já validado pelo schema; lança ApiError quando a resposta não é ok.
 * Respostas 204 usam o schema z.void().
 */
export async function api<T>(
  caminho: string,
  schema: z.ZodType<T>,
  opcoes: OpcoesApi = {}
): Promise<T> {
  const { metodo = "GET", corpo, autenticado = true } = opcoes

  const cabecalhos: Record<string, string> = { Accept: "application/json" }
  if (corpo !== undefined) {
    cabecalhos["Content-Type"] = "application/json"
  }
  if (autenticado) {
    const token = (await cookies()).get(COOKIE_TOKEN)?.value
    if (token) {
      cabecalhos.Authorization = `Bearer ${token}`
    }
  }

  let resposta: Response
  try {
    resposta = await fetch(montarUrl(caminho), {
      method: metodo,
      headers: cabecalhos,
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
      cache: "no-store",
    })
  } catch {
    throw new ApiError(503, "Não foi possível conectar à API. Verifique se ela está em execução.")
  }

  if (!resposta.ok) {
    throw await criarErro(resposta)
  }

  if (resposta.status === 204) {
    const vazio = schema.safeParse(undefined)
    if (!vazio.success) {
      throw new ApiError(502, "A API não devolveu os dados esperados.")
    }
    return vazio.data
  }

  const envelope = envelopeSucessoSchema(schema).safeParse(await lerJson(resposta))
  if (!envelope.success) {
    throw new ApiError(
      502,
      "A resposta da API não está no formato esperado.",
      envelope.error.issues.map((problema) => `${problema.path.join(".")}: ${problema.message}`)
    )
  }
  return envelope.data.dados
}
