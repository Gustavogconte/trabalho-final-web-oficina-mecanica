import { ApiError } from "@/lib/api-error"
import { api } from "@/lib/api"
import { type Orcamento, orcamentoSchema, orcamentosPaginadosSchema } from "@/lib/schemas/orcamentos"

export async function listarOrcamentos(pagina: number, status?: string) {
  const parametros = new URLSearchParams({ pagina: String(pagina) })
  if (status) parametros.set("status", status)
  return api(`/orcamentos?${parametros}`, orcamentosPaginadosSchema)
}

export async function buscarOrcamento(id: number): Promise<Orcamento | null> {
  try { return await api(`/orcamentos/${id}`, orcamentoSchema) }
  catch (erro) { if (erro instanceof ApiError && erro.status === 404) return null; throw erro }
}
