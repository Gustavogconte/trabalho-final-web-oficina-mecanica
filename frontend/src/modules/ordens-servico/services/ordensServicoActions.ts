"use server"

import { redirect } from "next/navigation"
import { z } from "zod"
import { type EstadoAcao, falhaDaApi, falhaDeValidacao } from "@/lib/acoes"
import { api } from "@/lib/api"
import { diagnosticoFormSchema, diagnosticoSchema, ordemServicoSchema, orcamentoFormSchema } from "@/lib/schemas/ordens-servico"

const idSchema = z.number().int().positive()

export async function registrarDiagnostico(id: number, _estado: EstadoAcao, dados: unknown): Promise<EstadoAcao> {
  const validId = idSchema.safeParse(id)
  const validacao = diagnosticoFormSchema.safeParse(dados)
  if (!validId.success) return { ok: false, mensagem: "Ordem de serviço inválida." }
  if (!validacao.success) return falhaDeValidacao(validacao.error)
  try {
    await api(`/ordens-servico/${validId.data}/diagnosticos`, diagnosticoSchema, { metodo: "POST", corpo: validacao.data })
  } catch (erro) { return falhaDaApi(erro) }
  redirect(`/ordens-servico/${validId.data}?aviso=diagnostico`)
}

export async function mudarStatusOrdem(id: number, status: "em_diagnostico" | "em_execucao" | "concluida" | "cancelada"): Promise<EstadoAcao> {
  const validId = idSchema.safeParse(id)
  if (!validId.success) return { ok: false, mensagem: "Ordem de serviço inválida." }
  try {
    await api(`/ordens-servico/${validId.data}/status`, ordemServicoSchema, { metodo: "PATCH", corpo: { status } })
  } catch (erro) { return falhaDaApi(erro) }
  redirect(`/ordens-servico/${validId.data}?aviso=status`)
}

export async function criarOrcamento(id: number, _estado: EstadoAcao, dados: unknown): Promise<EstadoAcao> {
  const validId = idSchema.safeParse(id)
  const validacao = orcamentoFormSchema.safeParse(dados)
  if (!validId.success) return { ok: false, mensagem: "Ordem de serviço inválida." }
  if (!validacao.success) return falhaDeValidacao(validacao.error)
  try {
    await api("/orcamentos", z.unknown(), { metodo: "POST", corpo: { ordemServicoId: validId.data, ...validacao.data } })
  } catch (erro) { return falhaDaApi(erro) }
  redirect(`/ordens-servico/${validId.data}?aviso=orcamento`)
}
