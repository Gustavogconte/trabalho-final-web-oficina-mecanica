"use client"

import { useActionState, useState } from "react"
import { estadoInicial } from "@/lib/acoes"
import { Botao } from "@/modules/comum"
import { mudarStatusUsuario } from "../services/usuariosActions"

type BotaoStatusUsuarioProps = { id: number; ativo: boolean; nome: string }

/** Desativar pede confirmação na própria tela; reativar é direto. */
export default function BotaoStatusUsuario({ id, ativo, nome }: BotaoStatusUsuarioProps) {
  const [confirmando, setConfirmando] = useState(false)
  const [estado, enviar, pendente] = useActionState(() => mudarStatusUsuario(id, !ativo), estadoInicial)

  if (ativo && !confirmando) {
    return <Botao type="button" variante="perigo" onClick={() => setConfirmando(true)}>Desativar conta</Botao>
  }

  return <form action={enviar} className="space-y-3">
    {ativo && <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
      {nome} não vai mais conseguir entrar no sistema, e quem estiver com a sessão aberta sai na próxima página. O histórico continua guardado. Confirma?
    </p>}
    {estado.mensagem && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{estado.mensagem}</p>}
    <div className="flex flex-wrap gap-2">
      <Botao type="submit" variante={ativo ? "perigo" : "primario"} carregando={pendente} rotuloCarregando="Salvando...">
        {ativo ? "Sim, desativar" : "Reativar conta"}
      </Botao>
      {ativo && <Botao type="button" variante="secundario" onClick={() => setConfirmando(false)}>Cancelar</Botao>}
    </div>
  </form>
}
