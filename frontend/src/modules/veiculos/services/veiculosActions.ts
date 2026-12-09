"use server"

import { redirect } from "next/navigation"
import { z } from "zod"
import { type EstadoAcao, falhaDaApi, falhaDeValidacao } from "@/lib/acoes"
import { api } from "@/lib/api"
import { ApiError } from "@/lib/api-error"
import { idVeiculoSchema, type VeiculoForm, veiculoFormSchema, veiculoSchema } from "@/lib/schemas/veiculos"

const ID_INVALIDO: EstadoAcao = { ok: false, mensagem: "Veículo inválido." }

// no formulário o ano é texto; a API espera número
function paraApi(dados: VeiculoForm) {
  return { ...dados, anoFabricacao: Number(dados.anoFabricacao) }
}

// a placa repetida (409) aparece embaixo do campo da placa
function falhaComPlaca(erro: unknown): EstadoAcao {
  if (erro instanceof ApiError && erro.status === 409) {
    return { ok: false, mensagem: "Confira os campos destacados.", erros: { placa: [erro.message] } }
  }
  return falhaDaApi(erro)
}

/** RF2: o cliente cadastra um veículo no nome dele. */
export async function cadastrarVeiculo(_estado: EstadoAcao, dados: VeiculoForm): Promise<EstadoAcao> {
  // o mesmo schema do formulário roda de novo aqui, porque a action pode ser chamada sem passar por ele
  const validacao = veiculoFormSchema.safeParse(dados)
  if (!validacao.success) {
    return falhaDeValidacao(validacao.error)
  }

  let id: number
  try {
    const criado = await api("/veiculos", veiculoSchema, { metodo: "POST", corpo: paraApi(validacao.data) })
    id = criado.id
  } catch (erro) {
    return falhaComPlaca(erro)
  }

  // o redirect fica fora do try, porque ele funciona lançando um erro que o Next trata
  redirect(`/veiculos/${id}?aviso=cadastrado`)
}

/** RF2: o dono edita marca, modelo, placa ou ano. A tela prende o id com bind. */
export async function editarVeiculo(
  idVeiculo: number,
  _estado: EstadoAcao,
  dados: VeiculoForm
): Promise<EstadoAcao> {
  const id = idVeiculoSchema.safeParse(idVeiculo)
  if (!id.success) {
    return ID_INVALIDO
  }
  const validacao = veiculoFormSchema.safeParse(dados)
  if (!validacao.success) {
    return falhaDeValidacao(validacao.error)
  }

  try {
    await api(`/veiculos/${id.data}`, veiculoSchema, { metodo: "PATCH", corpo: paraApi(validacao.data) })
  } catch (erro) {
    return falhaComPlaca(erro)
  }

  redirect(`/veiculos/${id.data}?aviso=editado`)
}

/**
 * RF2: o dono remove o veículo. A API recusa (409) se houver atendimento em andamento.
 * A tela prende o id com bind; o estado anterior que o useActionState manda não é usado.
 */
export async function removerVeiculo(idVeiculo: number): Promise<EstadoAcao> {
  const id = idVeiculoSchema.safeParse(idVeiculo)
  if (!id.success) {
    return ID_INVALIDO
  }

  try {
    // a remoção responde 204, sem corpo
    await api(`/veiculos/${id.data}`, z.void(), { metodo: "DELETE" })
  } catch (erro) {
    return falhaDaApi(erro)
  }

  redirect("/veiculos?aviso=removido")
}
