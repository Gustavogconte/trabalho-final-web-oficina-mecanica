"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { startTransition, useActionState } from "react"
import { useFieldArray, useForm, useWatch } from "react-hook-form"
import type { z } from "zod"
import { estadoInicial } from "@/lib/acoes"
import { type OrcamentoForm, orcamentoFormSchema } from "@/lib/schemas/ordens-servico"
import { Botao, Campo, Selecao } from "@/modules/comum"
import { formatarMoeda } from "@/lib/formatadores"
import { criarOrcamento } from "../services/ordensServicoActions"

const VAZIO: OrcamentoForm = { observacao: "", itens: [{ tipo: "peca", descricao: "", quantidade: 1, valorUnitario: 0 }] }

export default function FormularioOrcamento({ id }: { id: number }) {
  const [estado, enviar, pendente] = useActionState(criarOrcamento.bind(null, id), estadoInicial)
  const { register, control, handleSubmit, formState: { errors } } = useForm<z.input<typeof orcamentoFormSchema>, unknown, OrcamentoForm>({ resolver: zodResolver(orcamentoFormSchema), defaultValues: VAZIO, mode: "onBlur" })
  const { fields, append, remove } = useFieldArray({ control, name: "itens" })
  const itens = useWatch({ control, name: "itens" })
  const total = itens.reduce((soma, item) => soma + (Number(item.quantidade) || 0) * (Number(item.valorUnitario) || 0), 0)
  const submeter = handleSubmit((dados) => startTransition(() => enviar(dados)))
  return <form onSubmit={submeter} noValidate className="space-y-5 rounded-2xl border border-zinc-200 bg-white p-5">
    <h3 className="font-semibold text-zinc-950">Elaborar orçamento</h3>
    {fields.map((field, index) => <fieldset key={field.id} className="grid gap-3 rounded-xl border border-zinc-200 p-4 sm:grid-cols-2">
      <legend className="px-1 text-sm font-medium">Item {index + 1}</legend>
      <Selecao id={`tipo-${field.id}`} rotulo="Tipo" opcoes={[{ valor: "peca", rotulo: "Peça" }, { valor: "servico", rotulo: "Serviço" }]} {...register(`itens.${index}.tipo`)} />
      <Campo id={`descricao-${field.id}`} rotulo="Descrição" erro={errors.itens?.[index]?.descricao?.message} {...register(`itens.${index}.descricao`)} />
      <Campo id={`quantidade-${field.id}`} rotulo="Quantidade" type="number" min={1} max={999} erro={errors.itens?.[index]?.quantidade?.message} {...register(`itens.${index}.quantidade`, { valueAsNumber: true })} />
      <Campo id={`valor-${field.id}`} rotulo="Valor unitário (R$)" type="number" min={0} step="0.01" erro={errors.itens?.[index]?.valorUnitario?.message} {...register(`itens.${index}.valorUnitario`, { valueAsNumber: true })} />
      {fields.length > 1 && <Botao type="button" variante="perigo" onClick={() => remove(index)}>Remover item</Botao>}
    </fieldset>)}
    {errors.itens?.root?.message && <p role="alert" className="text-sm text-red-700">{errors.itens.root.message}</p>}
    <Botao type="button" variante="secundario" onClick={() => append({ tipo: "servico", descricao: "", quantidade: 1, valorUnitario: 0 })}>Adicionar item</Botao>
    <Campo id="observacao" rotulo="Observação (opcional)" maxLength={500} erro={errors.observacao?.message} {...register("observacao")} />
    <p className="text-right text-lg font-bold text-zinc-950">Total para conferência: {formatarMoeda(total)}</p>
    {estado.mensagem && <p role="alert" className="text-sm text-red-700">{estado.mensagem}</p>}
    <Botao type="submit" carregando={pendente} rotuloCarregando="Enviando...">Enviar para aprovação</Botao>
  </form>
}
