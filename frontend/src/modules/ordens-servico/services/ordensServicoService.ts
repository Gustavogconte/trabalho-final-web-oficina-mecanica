import { ApiError } from "@/lib/api-error"
import { api } from "@/lib/api"
import { type FiltroOrdemServico, filtroOrdemSchema, ordemServicoSchema, ordensServicoPaginadasSchema } from "@/lib/schemas/ordens-servico"

export async function listarOrdensServico(parametros: FiltroOrdemServico) {
  const filtro = filtroOrdemSchema.parse(parametros)
  const busca = new URLSearchParams({ pagina: String(filtro.pagina) })
  if (filtro.status) busca.set("status", filtro.status)
  return api(`/ordens-servico?${busca}`, ordensServicoPaginadasSchema)
}

export async function buscarOrdemServico(id: number) {
  try {
    return await api(`/ordens-servico/${id}`, ordemServicoSchema)
  } catch (erro) {
    if (erro instanceof ApiError && erro.status === 404) return null
    throw erro
  }
}
