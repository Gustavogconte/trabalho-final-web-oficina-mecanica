import { api } from "@/lib/api"
import { clientesPaginadosSchema, resumoSchema } from "@/lib/schemas/relatorios"

export async function buscarResumo() {
  return api("/relatorios/resumo", resumoSchema)
}

export async function listarClientes(pagina: number) {
  return api(`/relatorios/clientes?pagina=${pagina}&limite=20`, clientesPaginadosSchema)
}
