import { api } from "@/lib/api"
import { ApiError } from "@/lib/api-error"
import {
  agendamentoDetalheSchema,
  agendamentosPaginadosSchema,
  type FiltrosAgendamentos,
  pessoasPaginadasSchema,
  veiculosPaginadosSchema,
} from "@/lib/schemas/agendamentos"

/** Maior página que a API aceita; usada nas listas de escolha dos formulários. */
const LIMITE_MAXIMO = 50

/** GET /agendamentos: o cliente recebe só os dele; o admin, todos. */
export async function listarAgendamentos(filtros: Pick<FiltrosAgendamentos, "pagina" | "status" | "data">) {
  const parametros = new URLSearchParams({ pagina: String(filtros.pagina) })
  if (filtros.status) {
    parametros.set("status", filtros.status)
  }
  if (filtros.data) {
    parametros.set("data", filtros.data)
  }
  return api(`/agendamentos?${parametros}`, agendamentosPaginadosSchema)
}

/**
 * Todos os agendamentos de um mês (AAAA-MM), para o calendário.
 * A API devolve no máximo 50 por página, então busca as páginas seguintes até acabar.
 */
export async function listarAgendamentosDoMes(mes: string) {
  const parametros = new URLSearchParams({ mes, limite: "50", pagina: "1" })
  const primeira = await api(`/agendamentos?${parametros}`, agendamentosPaginadosSchema)
  const itens = [...primeira.itens]
  for (let pagina = 2; pagina <= primeira.meta.totalPaginas; pagina++) {
    parametros.set("pagina", String(pagina))
    const seguinte = await api(`/agendamentos?${parametros}`, agendamentosPaginadosSchema)
    itens.push(...seguinte.itens)
  }
  return itens
}

/** Devolve null quando o agendamento não existe ou é de outro cliente (404 da API). */
export async function buscarAgendamento(id: number) {
  try {
    return await api(`/agendamentos/${id}`, agendamentoDetalheSchema)
  } catch (erro) {
    if (erro instanceof ApiError && erro.status === 404) {
      return null
    }
    throw erro
  }
}

/** Veículos do cliente logado, para escolher no pedido de agendamento. */
export async function listarVeiculosDoCliente() {
  const { itens } = await api(`/veiculos?limite=${LIMITE_MAXIMO}`, veiculosPaginadosSchema)
  return itens
}

/** Mecânicos, para o admin escolher o responsável ao confirmar. */
export async function listarMecanicos() {
  const { itens } = await api(
    `/usuarios?papel=mecanico&ativo=true&limite=${LIMITE_MAXIMO}`,
    pessoasPaginadasSchema
  )
  return itens
}
