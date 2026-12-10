"use client"

import { startTransition, useActionState } from "react"
import { estadoInicial } from "@/lib/acoes"
import { Botao } from "@/modules/comum"
import { responderOrcamento } from "../services/orcamentosActions"

/**
 * O useActionState deixa o redirect da Server Action acontecer
 * (um try/catch aqui capturaria o NEXT_REDIRECT) e mostra o erro que a API devolver.
 */
export default function BotoesResposta({ id }: { id: number }) {
  const [estado, enviar, pendente] = useActionState(responderOrcamento.bind(null, id), estadoInicial)

  function responder(decisao: "aprovado" | "rejeitado") {
    const pergunta = decisao === "aprovado"
      ? "Confirmar a aprovação deste orçamento?"
      : "Deseja realmente rejeitar este orçamento? A ordem de serviço será cancelada."
    if (!window.confirm(pergunta)) return
    startTransition(() => enviar(decisao))
  }

  return <div className="space-y-2">
    <div className="flex flex-wrap gap-2">
      <Botao type="button" disabled={pendente} onClick={() => responder("aprovado")}>{pendente ? "Enviando..." : "Aprovar orçamento"}</Botao>
      <Botao type="button" variante="perigo" disabled={pendente} onClick={() => responder("rejeitado")}>Rejeitar orçamento</Botao>
    </div>
    {estado.mensagem && <p role="alert" className="text-sm text-red-700">{estado.mensagem}</p>}
  </div>
}
