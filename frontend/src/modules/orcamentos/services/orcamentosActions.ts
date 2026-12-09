"use server"

import { redirect } from "next/navigation"
import { z } from "zod"
import { type EstadoAcao, falhaDaApi } from "@/lib/acoes"
import { api } from "@/lib/api"
import { idVeiculoSchema } from "@/lib/schemas/veiculos"

const respostaSchema = z.object({ decisao: z.enum(["aprovado", "rejeitado"]) })

export async function responderOrcamento(id: number, decisao: unknown): Promise<EstadoAcao> {
  const validId = idVeiculoSchema.safeParse(id)
  const validacao = respostaSchema.safeParse({ decisao })
  if (!validId.success || !validacao.success) return { ok: false, mensagem: "Resposta inválida." }
  try {
    await api(`/orcamentos/${validId.data}/resposta`, z.unknown(), { metodo: "PATCH", corpo: validacao.data })
  } catch (erro) { return falhaDaApi(erro) }
  redirect(`/orcamentos/${validId.data}?aviso=${validacao.data.decisao}`)
}
