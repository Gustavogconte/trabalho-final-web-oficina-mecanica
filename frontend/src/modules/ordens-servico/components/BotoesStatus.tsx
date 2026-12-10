"use client"

import { startTransition, useActionState } from "react"
import { estadoInicial } from "@/lib/acoes"
import { Botao } from "@/modules/comum"
import { mudarStatusOrdem } from "../services/ordensServicoActions"

type Destino = "em_diagnostico" | "em_execucao" | "concluida" | "cancelada"

const ROTULOS: Record<Destino, string> = {
  em_diagnostico: "Iniciar diagnóstico",
  em_execucao: "Iniciar execução",
  concluida: "Concluir serviço",
  cancelada: "Cancelar OS",
}

/**
 * O useActionState deixa o redirect da Server Action acontecer
 * (um try/catch aqui capturaria o NEXT_REDIRECT) e mostra o erro que a API devolver.
 */
export default function BotoesStatus({ id, destinos }: { id: number; destinos: Destino[] }) {
  const [estado, enviar, pendente] = useActionState(mudarStatusOrdem.bind(null, id), estadoInicial)

  return <div className="flex flex-wrap gap-2">
    {destinos.map((status) => (
      <Botao key={status} type="button" variante={status === "cancelada" ? "perigo" : "primario"} disabled={pendente} onClick={() => startTransition(() => enviar(status))}>
        {pendente ? "Atualizando..." : ROTULOS[status]}
      </Botao>
    ))}
    {estado.mensagem && <p role="alert" className="w-full text-sm text-red-700">{estado.mensagem}</p>}
  </div>
}
