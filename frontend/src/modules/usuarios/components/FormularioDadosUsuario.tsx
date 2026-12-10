"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { startTransition, useActionState } from "react"
import { useForm } from "react-hook-form"
import { estadoInicial } from "@/lib/acoes"
import { type DadosUsuarioForm, dadosUsuarioSchema } from "@/lib/schemas/usuarios"
import { Botao, Campo } from "@/modules/comum"
import { atualizarDadosUsuario } from "../services/usuariosActions"

/** Nome, e-mail e telefone. O papel não muda depois de criado. */
export default function FormularioDadosUsuario({ id, valores }: { id: number; valores: DadosUsuarioForm }) {
  const [estado, enviar, pendente] = useActionState(atualizarDadosUsuario.bind(null, id), estadoInicial)
  const { register, handleSubmit, formState: { errors } } = useForm<DadosUsuarioForm>({
    resolver: zodResolver(dadosUsuarioSchema), defaultValues: valores, mode: "onBlur", reValidateMode: "onChange",
  })
  const erro = (campo: keyof DadosUsuarioForm) => errors[campo]?.message ?? estado.erros?.[campo]?.[0]
  const submeter = handleSubmit((dados) => startTransition(() => enviar(dados)))

  return <form onSubmit={submeter} noValidate className="space-y-5">
    {estado.mensagem && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{estado.mensagem}</p>}
    <div className="grid gap-5 sm:grid-cols-2">
      <Campo id="nome" rotulo="Nome" maxLength={100} erro={erro("nome")} {...register("nome")} />
      <Campo id="telefone" rotulo="Telefone" type="tel" maxLength={20} dica="Deixe vazio para apagar." erro={erro("telefone")} {...register("telefone")} />
      <div className="sm:col-span-2">
        <Campo id="email" rotulo="E-mail (é o login)" type="email" maxLength={150} dica="A pessoa passa a entrar com o e-mail novo." erro={erro("email")} {...register("email")} />
      </div>
    </div>
    <Botao type="submit" carregando={pendente} rotuloCarregando="Salvando...">Salvar dados</Botao>
  </form>
}
