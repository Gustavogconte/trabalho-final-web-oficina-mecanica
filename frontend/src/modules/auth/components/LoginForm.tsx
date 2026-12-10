"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { startTransition, useActionState } from "react"
import { useForm } from "react-hook-form"
import { estadoInicial } from "@/lib/acoes"
import { type LoginEntrada, loginSchema } from "@/lib/schemas/auth"
import { entrar } from "../services/authService"
import { LoginFormProps } from "../types/auth"
import BotaoEnviar from "./BotaoEnviar"
import CampoSenha from "./CampoSenha"
import CampoTexto from "./CampoTexto"
import MensagemFormulario from "./MensagemFormulario"

export default function LoginForm({ destino }: LoginFormProps) {
  const [estado, acao, pendente] = useActionState(entrar, estadoInicial)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginEntrada>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", senha: "" },
    mode: "onBlur",
    reValidateMode: "onChange",
  })

  const enviar = handleSubmit((dados) => {
    startTransition(() => acao({ dados, destino }))
  })

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-4">
      <MensagemFormulario estado={estado} />

      <CampoTexto
        id="email"
        rotulo="E-mail"
        type="email"
        autoComplete="email"
        inputMode="email"
        erro={errors.email?.message ?? estado.erros?.email?.[0]}
        {...register("email")}
      />

      <CampoSenha
        id="senha"
        rotulo="Senha"
        autoComplete="current-password"
        erro={errors.senha?.message ?? estado.erros?.senha?.[0]}
        {...register("senha")}
      />

      <BotaoEnviar enviando={pendente || isSubmitting} rotulo="Entrar" rotuloEnviando="Entrando..." />
    </form>
  )
}
