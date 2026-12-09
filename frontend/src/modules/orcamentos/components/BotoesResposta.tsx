"use client"

import { useState, useTransition } from "react"
import { Botao } from "@/modules/comum"
import { responderOrcamento } from "../services/orcamentosActions"

export default function BotoesResposta({ id }: { id: number }) {
  const [pendente, transicionar] = useTransition()
  const [erro, setErro] = useState("")
  function enviar(decisao: "aprovado" | "rejeitado") {
    const pergunta = decisao === "aprovado"
      ? "Confirmar a aprovação deste orçamento?"
      : "Deseja realmente rejeitar este orçamento? A ordem de serviço será cancelada."
    if (!window.confirm(pergunta)) return
    transicionar(async () => {
      try { setErro(""); await responderOrcamento(id, decisao) }
      catch (falha) { setErro(falha instanceof Error ? falha.message : "Não foi possível responder ao orçamento.") }
    })
  }
  return <div className="space-y-2">
    <div className="flex flex-wrap gap-2">
      <Botao type="button" disabled={pendente} onClick={() => enviar("aprovado")}>{pendente ? "Enviando..." : "Aprovar orçamento"}</Botao>
      <Botao type="button" variante="perigo" disabled={pendente} onClick={() => enviar("rejeitado")}>Rejeitar orçamento</Botao>
    </div>
    {erro && <p role="alert" className="text-sm text-red-700">{erro}</p>}
  </div>
}
