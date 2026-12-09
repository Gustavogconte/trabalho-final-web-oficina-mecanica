"use server"

import { redirect } from "next/navigation"
import { type EstadoAcao, falhaDaApi, falhaDeValidacao } from "@/lib/acoes"
import { api } from "@/lib/api"
import {
  agendamentoDetalheSchema,
  agendamentoSchema,
  type CancelamentoEntrada,
  cancelamentoSchema,
  comFusoDaOficina,
  type ConfirmacaoEntrada,
  confirmacaoSchema,
  idAgendamentoSchema,
  type NovoAgendamentoEntrada,
  novoAgendamentoSchema,
} from "@/lib/schemas/agendamentos"

const ID_INVALIDO: EstadoAcao = { ok: false, mensagem: "Agendamento inválido." }

type MudancaDeStatus =
  | { status: "confirmado"; mecanicoId: number; observacao?: string }
  | { status: "cancelado"; observacao?: string }

async function mudarStatus(id: number, corpo: MudancaDeStatus) {
  await api(`/agendamentos/${id}/status`, agendamentoDetalheSchema, {
    metodo: "PATCH",
    corpo,
  })
}

/** RF3: o cliente pede o agendamento. A data e hora vão com o fuso da oficina. */
export async function solicitarAgendamento(
  _estado: EstadoAcao,
  dados: NovoAgendamentoEntrada
): Promise<EstadoAcao> {
  const validacao = novoAgendamentoSchema.safeParse(dados)
  if (!validacao.success) {
    return falhaDeValidacao(validacao.error)
  }

  const { veiculoId, dataHora, tipo, descricao } = validacao.data
  let id: number
  try {
    const criado = await api("/agendamentos", agendamentoSchema, {
      metodo: "POST",
      corpo: {
        veiculoId: Number(veiculoId),
        dataHora: comFusoDaOficina(dataHora),
        tipo,
        descricao,
      },
    })
    id = criado.id
  } catch (erro) {
    return falhaDaApi(erro)
  }

  redirect(`/agendamentos/${id}?aviso=solicitado`)
}

/** RF4: o admin confirma escolhendo o mecânico; a API abre a OS na mesma transação. */
export async function confirmarAgendamento(
  _estado: EstadoAcao,
  entrada: { id: number; dados: ConfirmacaoEntrada }
): Promise<EstadoAcao> {
  const id = idAgendamentoSchema.safeParse(entrada?.id)
  if (!id.success) {
    return ID_INVALIDO
  }
  const validacao = confirmacaoSchema.safeParse(entrada?.dados)
  if (!validacao.success) {
    return falhaDeValidacao(validacao.error)
  }

  const { mecanicoId, observacao } = validacao.data
  try {
    await mudarStatus(id.data, {
      status: "confirmado",
      mecanicoId: Number(mecanicoId),
      observacao: observacao || undefined,
    })
  } catch (erro) {
    return falhaDaApi(erro)
  }

  redirect(`/agendamentos/${id.data}?aviso=confirmado`)
}

/** O cliente cancela o próprio pedido; o admin cancela com observação (seção 7 do contrato). */
export async function cancelarAgendamento(
  _estado: EstadoAcao,
  entrada: { id: number; dados: CancelamentoEntrada }
): Promise<EstadoAcao> {
  const id = idAgendamentoSchema.safeParse(entrada?.id)
  if (!id.success) {
    return ID_INVALIDO
  }
  const validacao = cancelamentoSchema.safeParse(entrada?.dados)
  if (!validacao.success) {
    return falhaDeValidacao(validacao.error)
  }

  try {
    await mudarStatus(id.data, {
      status: "cancelado",
      observacao: validacao.data.observacao || undefined,
    })
  } catch (erro) {
    return falhaDaApi(erro)
  }

  redirect(`/agendamentos/${id.data}?aviso=cancelado`)
}
