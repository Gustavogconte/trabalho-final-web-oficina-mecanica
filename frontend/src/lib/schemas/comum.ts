import { z } from "zod"

export const metaSchema = z.object({
  total: z.number().int(),
  pagina: z.number().int(),
  limite: z.number().int(),
  totalPaginas: z.number().int(),
})

export type Meta = z.infer<typeof metaSchema>

/** Lista paginada da API: `{ itens, meta: { total, pagina, limite, totalPaginas } }`. */
export function paginadoSchema<T extends z.ZodType>(itemSchema: T) {
  return z.object({
    itens: z.array(itemSchema),
    meta: metaSchema,
  })
}

export type Paginado<T> = {
  itens: T[]
  meta: Meta
}

/** Envelope de sucesso: `{ sucesso: true, dados }`. */
export function envelopeSucessoSchema<T extends z.ZodType>(dadosSchema: T) {
  return z.object({
    sucesso: z.literal(true),
    dados: dadosSchema,
  })
}

/** Envelope de erro: `{ sucesso: false, erro: { status, mensagem, detalhes? } }`. */
export const envelopeErroSchema = z.object({
  sucesso: z.literal(false),
  erro: z.object({
    status: z.number().int(),
    mensagem: z.string(),
    detalhes: z.array(z.string()).optional(),
  }),
  caminho: z.string().optional(),
  timestamp: z.string().optional(),
})

export type EnvelopeErro = z.infer<typeof envelopeErroSchema>
