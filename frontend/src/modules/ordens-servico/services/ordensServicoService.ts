import { ApiError } from "@/lib/api-error"
import { api, apiArquivo } from "@/lib/api"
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

// devolve a Response com a imagem; null quando o id é inválido ou a API responde 404
export async function buscarFotoDiagnostico(id: number, fotoId: number) {
  if (!Number.isInteger(id) || id < 1 || !Number.isInteger(fotoId) || fotoId < 1) return null
  try {
    return await apiArquivo(`/ordens-servico/${id}/fotos/${fotoId}`)
  } catch (erro) {
    if (erro instanceof ApiError && erro.status === 404) return null
    throw erro
  }
}
