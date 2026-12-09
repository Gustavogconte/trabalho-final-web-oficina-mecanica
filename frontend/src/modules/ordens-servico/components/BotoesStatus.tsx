"use client"

import { useState, useTransition } from "react"
import { Botao } from "@/modules/comum"
import { mudarStatusOrdem } from "../services/ordensServicoActions"

export default function BotoesStatus({ id, destinos }: { id: number; destinos: Array<"em_diagnostico" | "em_execucao" | "concluida" | "cancelada"> }) {
  const [pendente, transicionar] = useTransition()
  const [erro, setErro] = useState("")
  const rotulos = { em_diagnostico: "Iniciar diagnóstico", em_execucao: "Iniciar execução", concluida: "Concluir serviço", cancelada: "Cancelar OS" } as const
  return <div className="flex flex-wrap gap-2">
    {destinos.map((status) => <form key={status} action={() => transicionar(async () => {
      try { setErro(""); await mudarStatusOrdem(id, status) }
      catch (falha) { setErro(falha instanceof Error ? falha.message : "Não foi possível atualizar o status.") }
    })}>
      <Botao type="submit" variante={status === "cancelada" ? "perigo" : "primario"} disabled={pendente}>{pendente ? "Atualizando..." : rotulos[status]}</Botao>
    </form>)}
    {erro && <p role="alert" className="w-full text-sm text-red-700">{erro}</p>}
  </div>
}
