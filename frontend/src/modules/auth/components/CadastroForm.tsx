"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import Link from "next/link"
import { startTransition, useActionState } from "react"
import { FormProvider, useForm } from "react-hook-form"
import { estadoInicial } from "@/lib/acoes"
import { type CadastroEntrada, cadastroSchema } from "@/lib/schemas/auth"
import { ENDERECO_VAZIO } from "@/lib/schemas/endereco"
import { CamposEndereco } from "@/modules/comum"
import { cadastrar } from "../services/authService"
import BotaoEnviar from "./BotaoEnviar"
import CampoTexto from "./CampoTexto"
import MensagemFormulario from "./MensagemFormulario"

export default function CadastroForm() {
  const [estado, acao, pendente] = useActionState(cadastrar, estadoInicial)

  const formulario = useForm<CadastroEntrada>({
    resolver: zodResolver(cadastroSchema),
    defaultValues: {
      nome: "",
      email: "",
      telefone: "",
      endereco: ENDERECO_VAZIO,
      senha: "",
      confirmacaoSenha: "",
    },
    mode: "onBlur",
    reValidateMode: "onChange",
  })
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = formulario

  const enviar = handleSubmit((dados) => {
    startTransition(() => acao(dados))
  })

  return (
    // o FormProvider entrega o formulário aos CamposEndereco (useFormContext)
    <FormProvider {...formulario}>
    <form onSubmit={enviar} noValidate className="flex flex-col gap-4">
      <MensagemFormulario estado={estado} />
      {estado.ok ? (
        <Link
          href="/login"
          className="text-sm font-semibold text-zinc-900 underline underline-offset-4 dark:text-zinc-100"
        >
          Ir para o login
        </Link>
      ) : null}

      <CampoTexto
        id="nome"
        rotulo="Nome completo"
        autoComplete="name"
        erro={errors.nome?.message ?? estado.erros?.nome?.[0]}
        {...register("nome")}
      />

      <CampoTexto
        id="email"
        rotulo="E-mail"
        type="email"
        autoComplete="email"
        inputMode="email"
        erro={errors.email?.message ?? estado.erros?.email?.[0]}
        {...register("email")}
      />

      <CampoTexto
        id="telefone"
        rotulo="Telefone (opcional)"
        type="tel"
        autoComplete="tel"
        dica="Com DDD, por exemplo (45) 99999-0000."
        erro={errors.telefone?.message ?? estado.erros?.telefone?.[0]}
        {...register("telefone")}
      />

      <CamposEndereco errosServidor={estado.erros?.endereco} />

      <CampoTexto
        id="senha"
        rotulo="Senha"
        type="password"
        autoComplete="new-password"
        dica="Mínimo de 8 caracteres."
        erro={errors.senha?.message ?? estado.erros?.senha?.[0]}
        {...register("senha")}
      />

      <CampoTexto
        id="confirmacaoSenha"
        rotulo="Confirme a senha"
        type="password"
        autoComplete="new-password"
        erro={errors.confirmacaoSenha?.message ?? estado.erros?.confirmacaoSenha?.[0]}
        {...register("confirmacaoSenha")}
      />

      <BotaoEnviar
        enviando={pendente || isSubmitting}
        rotulo="Criar conta"
        rotuloEnviando="Criando conta..."
      />
    </form>
    </FormProvider>
  )
}
