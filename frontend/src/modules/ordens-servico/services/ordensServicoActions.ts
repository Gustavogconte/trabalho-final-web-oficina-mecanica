"use server"

import { redirect } from "next/navigation"
import { z } from "zod"
import { type EstadoAcao, falhaDaApi, falhaDeValidacao } from "@/lib/acoes"
import { api } from "@/lib/api"
import { diagnosticoFormSchema, diagnosticoSchema, fotosDiagnosticoSchema, ordemServicoSchema, orcamentoFormSchema } from "@/lib/schemas/ordens-servico"

const idSchema = z.number().int().positive()
const destinoSchema = z.enum(["em_diagnostico", "em_execucao", "concluida", "cancelada"])

// recebe FormData por causa das fotos: texto e arquivos são validados de novo aqui, no servidor
export async function registrarDiagnostico(id: number, _estado: EstadoAcao, dados: FormData): Promise<EstadoAcao> {
  const validId = idSchema.safeParse(id)
  const validacao = diagnosticoFormSchema.safeParse({
    descricao: dados.get("descricao"),
    servicosNecessarios: dados.get("servicosNecessarios"),
  })
  const fotos = fotosDiagnosticoSchema.safeParse(dados.getAll("fotos"))
  if (!validId.success) return { ok: false, mensagem: "Ordem de serviço inválida." }
  if (!validacao.success) return falhaDeValidacao(validacao.error)
  if (!fotos.success) return { ok: false, mensagem: fotos.error.issues[0].message }

  const corpo = new FormData()
  corpo.append("descricao", validacao.data.descricao)
  corpo.append("servicosNecessarios", validacao.data.servicosNecessarios)
  fotos.data.forEach((foto) => corpo.append("fotos", foto, foto.name))
  try {
    await api(`/ordens-servico/${validId.data}/diagnosticos`, diagnosticoSchema, { metodo: "POST", corpo })
  } catch (erro) { return falhaDaApi(erro) }
  redirect(`/ordens-servico/${validId.data}?aviso=diagnostico`)
}

// usada com useActionState: o redirect no fim só funciona se o cliente não capturar o erro dele
export async function mudarStatusOrdem(id: number, _estado: EstadoAcao, status: unknown): Promise<EstadoAcao> {
  const validId = idSchema.safeParse(id)
  const validStatus = destinoSchema.safeParse(status)
  if (!validId.success || !validStatus.success) return { ok: false, mensagem: "Pedido inválido." }
  try {
    await api(`/ordens-servico/${validId.data}/status`, ordemServicoSchema, { metodo: "PATCH", corpo: { status: validStatus.data } })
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
