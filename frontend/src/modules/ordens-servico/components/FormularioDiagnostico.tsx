"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { startTransition, useActionState } from "react"
import { useForm } from "react-hook-form"
import { estadoInicial } from "@/lib/acoes"
import { type DiagnosticoForm, diagnosticoFormSchema } from "@/lib/schemas/ordens-servico"
import { AreaTexto, Botao } from "@/modules/comum"
import { registrarDiagnostico } from "../services/ordensServicoActions"

export default function FormularioDiagnostico({ id }: { id: number }) {
  const [estado, enviar, pendente] = useActionState(registrarDiagnostico.bind(null, id), estadoInicial)
  const { register, handleSubmit, formState: { errors } } = useForm<DiagnosticoForm>({
    resolver: zodResolver(diagnosticoFormSchema), defaultValues: { descricao: "", servicosNecessarios: "" }, mode: "onBlur",
  })
  const submeter = handleSubmit((dados) => startTransition(() => enviar(dados)))
  return <form onSubmit={submeter} noValidate className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5">
    <h3 className="font-semibold text-zinc-950">Registrar diagnóstico</h3>
    <AreaTexto id="descricao" rotulo="O que foi constatado" rows={3} erro={errors.descricao?.message ?? estado.erros?.descricao?.[0]} {...register("descricao")} />
    <AreaTexto id="servicosNecessarios" rotulo="Serviços necessários" rows={3} erro={errors.servicosNecessarios?.message ?? estado.erros?.servicosNecessarios?.[0]} {...register("servicosNecessarios")} />
    {estado.mensagem && <p role="alert" className="text-sm text-red-700">{estado.mensagem}</p>}
    <Botao type="submit" carregando={pendente} rotuloCarregando="Salvando...">Salvar diagnóstico</Botao>
  </form>
}
