import { api } from "@/lib/api"
import { ApiError } from "@/lib/api-error"
import {
  type FiltrosVeiculos,
  historicoSchema,
  veiculoSchema,
  veiculosPaginadosSchema,
} from "@/lib/schemas/veiculos"

/** GET /veiculos: o cliente recebe só os dele; o admin, todos. */
export async function listarVeiculos(filtros: FiltrosVeiculos) {
  const parametros = new URLSearchParams({ pagina: String(filtros.pagina) })
  if (filtros.busca) {
    parametros.set("busca", filtros.busca)
  }
  return api(`/veiculos?${parametros}`, veiculosPaginadosSchema)
}

/** Devolve null quando o veículo não existe ou é de outro cliente (404 da API). */
export async function buscarVeiculo(id: number) {
  try {
    return await api(`/veiculos/${id}`, veiculoSchema)
  } catch (erro) {
    if (erro instanceof ApiError && erro.status === 404) {
      return null
    }
    throw erro
  }
}

/** RF9: as OS do veículo, da mais recente para a mais antiga. Null no 404. */
export async function buscarHistorico(id: number, pagina: number) {
  try {
    return await api(`/veiculos/${id}/historico?pagina=${pagina}`, historicoSchema)
  } catch (erro) {
    if (erro instanceof ApiError && erro.status === 404) {
      return null
    }
    throw erro
  }
}
