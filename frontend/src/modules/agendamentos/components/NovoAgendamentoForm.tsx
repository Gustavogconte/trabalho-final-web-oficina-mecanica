"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import Link from "next/link"
import { startTransition, useActionState } from "react"
import { useForm } from "react-hook-form"
import { estadoInicial } from "@/lib/acoes"
import {
  type NovoAgendamentoEntrada,
  novoAgendamentoSchema,
  TIPOS_AGENDAMENTO,
  type TipoAgendamento,
} from "@/lib/schemas/agendamentos"
import BotaoEnviar from "@/modules/auth/components/BotaoEnviar"
import CampoTexto from "@/modules/auth/components/CampoTexto"
import MensagemFormulario from "@/modules/auth/components/MensagemFormulario"
import { solicitarAgendamento } from "../services/agendamentosActions"
import { ROTULOS_TIPO } from "../services/formatacao"
import { NovoAgendamentoFormProps } from "../types/agendamentos"
import CampoOpcoes from "./CampoOpcoes"
import CampoSelecao from "./CampoSelecao"
import CampoTextoLongo from "./CampoTextoLongo"

const DESCRICOES_TIPO: Record<TipoAgendamento, string> = {
  manutencao: "Revisão, troca de óleo e outros serviços programados.",
  reparacao: "Conserto de um defeito ou problema que apareceu.",
}

const OPCOES_TIPO = TIPOS_AGENDAMENTO.map((tipo) => ({
  valor: tipo,
  rotulo: ROTULOS_TIPO[tipo],
  descricao: DESCRICOES_TIPO[tipo],
}))

export default function NovoAgendamentoForm({
  veiculos,
  veiculoInicial,
  dataMinima,
}: NovoAgendamentoFormProps) {
  const [estado, acao, pendente] = useActionState(solicitarAgendamento, estadoInicial)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<NovoAgendamentoEntrada>({
    resolver: zodResolver(novoAgendamentoSchema),
    defaultValues: { veiculoId: veiculoInicial, dataHora: "", tipo: undefined, descricao: "" },
    mode: "onBlur",
    reValidateMode: "onChange",
  })

  const enviar = handleSubmit((dados) => {
    startTransition(() => acao(dados))
  })

  const opcoesVeiculo = veiculos.map((veiculo) => ({
    valor: String(veiculo.id),
    rotulo: `${veiculo.marca} ${veiculo.modelo} · ${veiculo.placa}`,
  }))

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-5">
      <MensagemFormulario estado={estado} />

      <CampoSelecao
        id="veiculoId"
        rotulo="Veículo"
        textoVazio="Selecione o veículo"
        opcoes={opcoesVeiculo}
        erro={errors.veiculoId?.message ?? estado.erros?.veiculoId?.[0]}
        {...register("veiculoId")}
      />

      <CampoTexto
        id="dataHora"
        rotulo="Data e hora"
        type="datetime-local"
        min={dataMinima}
        dica="Horário de Brasília, o mesmo da oficina."
        erro={errors.dataHora?.message ?? estado.erros?.dataHora?.[0]}
        {...register("dataHora")}
      />

      <CampoOpcoes
        id="tipo"
        legenda="Tipo de serviço"
        opcoes={OPCOES_TIPO}
        registro={register("tipo")}
        erro={errors.tipo?.message ?? estado.erros?.tipo?.[0]}
      />

      <CampoTextoLongo
        id="descricao"
        rotulo="Descrição"
        rows={4}
        maxLength={500}
        dica="Conte o problema ou o serviço que você quer, em 5 a 500 caracteres."
        erro={errors.descricao?.message ?? estado.erros?.descricao?.[0]}
        {...register("descricao")}
      />

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
        <Link
          href="/agendamentos"
          className="rounded-md px-4 py-2.5 text-center text-sm font-semibold text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          Cancelar
        </Link>
        <div className="sm:w-56">
          <BotaoEnviar
            enviando={pendente || isSubmitting}
            rotulo="Pedir agendamento"
            rotuloEnviando="Enviando..."
          />
        </div>
      </div>
    </form>
  )
}
