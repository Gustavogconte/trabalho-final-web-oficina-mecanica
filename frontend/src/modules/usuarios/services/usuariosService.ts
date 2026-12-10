import { ApiError } from "@/lib/api-error"
import { api } from "@/lib/api"
import type { Papel } from "@/lib/schemas/auth"
import { usuarioAdminSchema, usuariosPaginadosSchema } from "@/lib/schemas/usuarios"

export async function listarUsuarios(pagina: number, papel?: Papel) {
  const parametros = new URLSearchParams({ pagina: String(pagina), limite: "20" })
  if (papel) parametros.set("papel", papel)
  return api(`/usuarios?${parametros}`, usuariosPaginadosSchema)
}

/** null quando o usuário não existe (404 da API). */
export async function buscarUsuario(id: number) {
  try {
    return await api(`/usuarios/${id}`, usuarioAdminSchema)
  } catch (erro) {
    if (erro instanceof ApiError && erro.status === 404) return null
    throw erro
  }
}
