"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { startTransition, useActionState } from "react"
import { useForm } from "react-hook-form"
import { estadoInicial } from "@/lib/acoes"
import { type EdicaoUsuarioForm, edicaoUsuarioSchema } from "@/lib/schemas/usuarios"
import { Botao, Campo } from "@/modules/comum"
import { atualizarUsuario } from "../services/usuariosActions"

/** Nome e telefone: o e-mail é o login e o papel não muda depois de criado. */
export default function FormularioEditarUsuario({ id, valores }: { id: number; valores: EdicaoUsuarioForm }) {
  const [estado, enviar, pendente] = useActionState(atualizarUsuario.bind(null, id), estadoInicial)
  const { register, handleSubmit, formState: { errors } } = useForm<EdicaoUsuarioForm>({
    resolver: zodResolver(edicaoUsuarioSchema), defaultValues: valores, mode: "onBlur", reValidateMode: "onChange",
  })
  const submeter = handleSubmit((dados) => startTransition(() => enviar(dados)))

  return <form onSubmit={submeter} noValidate className="space-y-5">
    {estado.mensagem && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{estado.mensagem}</p>}
    <div className="grid gap-5 sm:grid-cols-2">
      <Campo id="nome" rotulo="Nome" maxLength={100} erro={errors.nome?.message ?? estado.erros?.nome?.[0]} {...register("nome")} />
      <Campo id="telefone" rotulo="Telefone" type="tel" maxLength={20} dica="Deixe vazio para apagar." erro={errors.telefone?.message ?? estado.erros?.telefone?.[0]} {...register("telefone")} />
    </div>
    <Botao type="submit" carregando={pendente} rotuloCarregando="Salvando...">Salvar alterações</Botao>
  </form>
}
