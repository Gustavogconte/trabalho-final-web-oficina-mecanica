"use client"

import { useActionState, useState } from "react"
import { estadoInicial } from "@/lib/acoes"
import MensagemFormulario from "@/modules/auth/components/MensagemFormulario"
import { RemoverVeiculoProps } from "../types/veiculos"

/** Remover não tem volta: o primeiro clique só pede a confirmação. */
export default function RemoverVeiculo({ acao }: RemoverVeiculoProps) {
  const [estado, remover, pendente] = useActionState(acao, estadoInicial)
  const [confirmando, setConfirmando] = useState(false)

  return (
    <form action={remover} className="flex flex-col gap-3">
      {/* aqui aparece o 409 da API quando o veículo tem atendimento em andamento */}
      <MensagemFormulario estado={estado} />

      {confirmando ? (
        <div className="flex flex-col gap-3 rounded-md border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950">
          <p className="text-sm font-medium text-red-800 dark:text-red-200">
            Tem certeza? O veículo sai da sua lista, mas o histórico de manutenções continua guardado na oficina.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="submit"
              // o botão que foi clicado some, então o foco vai para a confirmação
              autoFocus
              disabled={pendente}
              aria-busy={pendente}
              className="rounded-md bg-red-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {pendente ? "Removendo..." : "Sim, remover"}
            </button>
            <button
              type="button"
              disabled={pendente}
              onClick={() => setConfirmando(false)}
              className="rounded-md px-4 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-white disabled:opacity-60 dark:text-zinc-300 dark:hover:bg-zinc-900"
            >
              Não, voltar
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirmando(true)}
          className="self-start rounded-md border border-red-300 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 dark:border-red-800 dark:text-red-300 dark:hover:bg-red-950"
        >
          Remover veículo
        </button>
      )}
    </form>
  )
}
