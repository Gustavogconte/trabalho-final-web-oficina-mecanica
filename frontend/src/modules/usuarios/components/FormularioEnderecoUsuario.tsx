"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { startTransition, useActionState } from "react"
import { FormProvider, useForm } from "react-hook-form"
import { estadoInicial } from "@/lib/acoes"
import type { EnderecoResposta } from "@/lib/schemas/endereco"
import { type EnderecoUsuarioForm, enderecoUsuarioSchema } from "@/lib/schemas/usuarios"
import { Botao, CamposEndereco } from "@/modules/comum"
import { atualizarEnderecoUsuario } from "../services/usuariosActions"

/** Endereço inteiro: começa com o atual (ou vazio) e vai todo para a API. */
export default function FormularioEnderecoUsuario({ id, atual }: { id: number; atual?: EnderecoResposta | null }) {
  const [estado, enviar, pendente] = useActionState(atualizarEnderecoUsuario.bind(null, id), estadoInicial)
  const formulario = useForm<EnderecoUsuarioForm>({
    resolver: zodResolver(enderecoUsuarioSchema),
    defaultValues: {
      endereco: {
        // o CEP volta com o hífen para ficar fácil de ler
        cep: atual?.cep ? `${atual.cep.slice(0, 5)}-${atual.cep.slice(5)}` : "",
        logradouro: atual?.logradouro ?? "",
        numero: atual?.numero ?? "",
        complemento: atual?.complemento ?? "",
        bairro: atual?.bairro ?? "",
        cidade: atual?.cidade ?? "",
        ...(atual?.uf ? { uf: atual.uf as EnderecoUsuarioForm["endereco"]["uf"] } : {}),
      },
    },
    mode: "onBlur",
    reValidateMode: "onChange",
  })
  const submeter = formulario.handleSubmit((dados) => startTransition(() => enviar(dados)))

  return <FormProvider {...formulario}>
    <form onSubmit={submeter} noValidate className="space-y-5">
      {estado.mensagem && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{estado.mensagem}</p>}
      <CamposEndereco errosServidor={estado.erros?.endereco} />
      <Botao type="submit" carregando={pendente} rotuloCarregando="Salvando...">Salvar endereço</Botao>
    </form>
  </FormProvider>
}
