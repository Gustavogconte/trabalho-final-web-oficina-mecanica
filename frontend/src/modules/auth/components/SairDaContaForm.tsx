"use client"

import { useFormStatus } from "react-dom"
import { sair } from "../services/authService"
import BotaoEnviar from "./BotaoEnviar"

// useFormStatus só enxerga o envio de um form acima dele, por isso o botão fica num componente à parte
function BotaoSairDaConta() {
  const { pending } = useFormStatus()
  return <BotaoEnviar enviando={pending} rotulo="Sair da conta" rotuloEnviando="Saindo..." />
}

/** Confirma a saída: a Server Action apaga o cookie da sessão e volta para /login. */
export default function SairDaContaForm() {
  return (
    <form action={sair}>
      <BotaoSairDaConta />
    </form>
  )
}
