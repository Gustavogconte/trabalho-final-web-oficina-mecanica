"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { startTransition, useActionState } from "react"
import { FormProvider, useForm, useWatch } from "react-hook-form"
import { estadoInicial } from "@/lib/acoes"
import { ENDERECO_VAZIO } from "@/lib/schemas/endereco"
import { type NovoUsuarioForm, novoUsuarioSchema } from "@/lib/schemas/usuarios"
import { Botao, Campo, CamposEndereco, Selecao } from "@/modules/comum"
import { criarUsuario } from "../services/usuariosActions"

const PAPEIS = [
  { valor: "mecanico", rotulo: "Mecânico" },
  { valor: "admin", rotulo: "Administrador" },
  { valor: "cliente", rotulo: "Cliente" },
]

/** O admin cadastra mecânicos, outros admins ou clientes, com uma senha inicial. */
export default function FormularioNovoUsuario() {
  const [estado, enviar, pendente] = useActionState(criarUsuario, estadoInicial)
  const formulario = useForm<NovoUsuarioForm>({
    resolver: zodResolver(novoUsuarioSchema),
    defaultValues: { nome: "", email: "", telefone: "", papel: "mecanico", endereco: ENDERECO_VAZIO, senha: "", confirmacaoSenha: "" },
    mode: "onBlur",
    reValidateMode: "onChange",
    // campos que saem da tela saem também dos dados: mecânico e admin vão sem endereço
    shouldUnregister: true,
  })
  const { register, handleSubmit, control, formState: { errors } } = formulario
  const papel = useWatch({ control, name: "papel" })
  const erro = (campo: Exclude<keyof NovoUsuarioForm, "endereco">) => errors[campo]?.message ?? estado.erros?.[campo]?.[0]
  const submeter = handleSubmit((dados) => startTransition(() => enviar(dados)))

  return <FormProvider {...formulario}>
    <form onSubmit={submeter} noValidate className="space-y-5">
      {estado.mensagem && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{estado.mensagem}</p>}
      <div className="grid gap-5 sm:grid-cols-2">
        <Campo id="nome" rotulo="Nome" autoComplete="off" maxLength={100} erro={erro("nome")} {...register("nome")} />
        <Selecao id="papel" rotulo="Papel" opcoes={PAPEIS} erro={erro("papel")} {...register("papel")} />
        <Campo id="email" rotulo="E-mail (é o login)" type="email" autoComplete="off" maxLength={150} erro={erro("email")} {...register("email")} />
        <Campo id="telefone" rotulo="Telefone (opcional)" type="tel" maxLength={20} erro={erro("telefone")} {...register("telefone")} />
      </div>
      {papel === "cliente" && <CamposEndereco errosServidor={estado.erros?.endereco} />}
      <div className="grid gap-5 sm:grid-cols-2">
        <Campo id="senha" rotulo="Senha inicial" type="password" autoComplete="new-password" dica="Mínimo de 8 caracteres. Passe para a pessoa por um canal seguro." erro={erro("senha")} {...register("senha")} />
        <Campo id="confirmacaoSenha" rotulo="Confirme a senha" type="password" autoComplete="new-password" erro={erro("confirmacaoSenha")} {...register("confirmacaoSenha")} />
      </div>
      <Botao type="submit" carregando={pendente} rotuloCarregando="Cadastrando...">Cadastrar usuário</Botao>
    </form>
  </FormProvider>
}
