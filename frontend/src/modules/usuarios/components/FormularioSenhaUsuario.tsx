"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { startTransition, useActionState } from "react"
import { useForm } from "react-hook-form"
import { estadoInicial } from "@/lib/acoes"
import { type NovaSenhaForm, novaSenhaSchema } from "@/lib/schemas/usuarios"
import { Botao, Campo } from "@/modules/comum"
import { redefinirSenhaUsuario } from "../services/usuariosActions"

/** O admin define uma senha nova; a antiga deixa de valer na hora. */
export default function FormularioSenhaUsuario({ id }: { id: number }) {
  const [estado, enviar, pendente] = useActionState(redefinirSenhaUsuario.bind(null, id), estadoInicial)
  const { register, handleSubmit, formState: { errors } } = useForm<NovaSenhaForm>({
    resolver: zodResolver(novaSenhaSchema),
    defaultValues: { senha: "", confirmacaoSenha: "" },
    mode: "onBlur",
    reValidateMode: "onChange",
  })
  const erro = (campo: keyof NovaSenhaForm) => errors[campo]?.message ?? estado.erros?.[campo]?.[0]
  const submeter = handleSubmit((dados) => startTransition(() => enviar(dados)))

  return <form onSubmit={submeter} noValidate className="space-y-5">
    {estado.mensagem && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{estado.mensagem}</p>}
    <div className="grid gap-5 sm:grid-cols-2">
      <Campo id="senha" rotulo="Nova senha" type="password" autoComplete="new-password" dica="Mínimo de 8 caracteres. Passe para a pessoa por um canal seguro." erro={erro("senha")} {...register("senha")} />
      <Campo id="confirmacaoSenha" rotulo="Confirme a nova senha" type="password" autoComplete="new-password" erro={erro("confirmacaoSenha")} {...register("confirmacaoSenha")} />
    </div>
    <Botao type="submit" carregando={pendente} rotuloCarregando="Salvando...">Definir nova senha</Botao>
  </form>
}
