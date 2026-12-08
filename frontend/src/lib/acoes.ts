import { z } from "zod"
import { ApiError } from "./api-error"

/** Retorno padrão das Server Actions usadas com useActionState. */
export type EstadoAcao = {
  ok: boolean
  mensagem?: string
  erros?: Record<string, string[]>
}

export const estadoInicial: EstadoAcao = { ok: false }

/** Converte o resultado de um safeParse que falhou em erros por campo. */
export function falhaDeValidacao(erro: z.ZodError): EstadoAcao {
  return {
    ok: false,
    mensagem: "Confira os campos destacados.",
    erros: z.flattenError(erro).fieldErrors,
  }
}

/**
 * Converte um ApiError na mensagem mostrada ao usuário.
 * Qualquer outro erro é relançado para o error.tsx mais próximo.
 */
export function falhaDaApi(erro: unknown): EstadoAcao {
  if (!(erro instanceof ApiError)) {
    throw erro
  }
  const mensagem = erro.detalhes?.length
    ? `${erro.message}: ${erro.detalhes.join("; ")}`
    : erro.message
  return { ok: false, mensagem }
}
