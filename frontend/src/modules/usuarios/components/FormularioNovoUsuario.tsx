"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { startTransition, useActionState } from "react"
import { useForm } from "react-hook-form"
import { estadoInicial } from "@/lib/acoes"
import { type NovoUsuarioForm, novoUsuarioSchema } from "@/lib/schemas/usuarios"
import { Botao, Campo, Selecao } from "@/modules/comum"
import { criarUsuario } from "../services/usuariosActions"

const VAZIO: NovoUsuarioForm = { nome: "", email: "", telefone: "", papel: "mecanico", senha: "", confirmacaoSenha: "" }

const PAPEIS = [
  { valor: "mecanico", rotulo: "Mecânico" },
  { valor: "admin", rotulo: "Administrador" },
  { valor: "cliente", rotulo: "Cliente" },
]

/** O admin cadastra mecânicos, outros admins ou clientes, com uma senha inicial. */
export default function FormularioNovoUsuario() {
  const [estado, enviar, pendente] = useActionState(criarUsuario, estadoInicial)
  const { register, handleSubmit, formState: { errors } } = useForm<NovoUsuarioForm>({
    resolver: zodResolver(novoUsuarioSchema), defaultValues: VAZIO, mode: "onBlur", reValidateMode: "onChange",
  })
  const erro = (campo: keyof NovoUsuarioForm) => errors[campo]?.message ?? estado.erros?.[campo]?.[0]
  const submeter = handleSubmit((dados) => startTransition(() => enviar(dados)))

  return <form onSubmit={submeter} noValidate className="space-y-5">
    {estado.mensagem && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{estado.mensagem}</p>}
    <div className="grid gap-5 sm:grid-cols-2">
      <Campo id="nome" rotulo="Nome" autoComplete="off" maxLength={100} erro={erro("nome")} {...register("nome")} />
      <Selecao id="papel" rotulo="Papel" opcoes={PAPEIS} erro={erro("papel")} {...register("papel")} />
      <Campo id="email" rotulo="E-mail (é o login)" type="email" autoComplete="off" maxLength={150} erro={erro("email")} {...register("email")} />
      <Campo id="telefone" rotulo="Telefone (opcional)" type="tel" maxLength={20} erro={erro("telefone")} {...register("telefone")} />
      <Campo id="senha" rotulo="Senha inicial" type="password" autoComplete="new-password" dica="De 8 a 72 caracteres. Passe para a pessoa por um canal seguro." erro={erro("senha")} {...register("senha")} />
      <Campo id="confirmacaoSenha" rotulo="Confirme a senha" type="password" autoComplete="new-password" erro={erro("confirmacaoSenha")} {...register("confirmacaoSenha")} />
    </div>
    <Botao type="submit" carregando={pendente} rotuloCarregando="Cadastrando...">Cadastrar usuário</Botao>
  </form>
}
