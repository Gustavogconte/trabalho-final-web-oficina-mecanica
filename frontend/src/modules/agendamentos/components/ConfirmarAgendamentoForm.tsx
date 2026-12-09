"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { startTransition, useActionState } from "react"
import { useForm } from "react-hook-form"
import { estadoInicial } from "@/lib/acoes"
import { type ConfirmacaoEntrada, confirmacaoSchema } from "@/lib/schemas/agendamentos"
import BotaoEnviar from "@/modules/auth/components/BotaoEnviar"
import MensagemFormulario from "@/modules/auth/components/MensagemFormulario"
import { confirmarAgendamento } from "../services/agendamentosActions"
import { ConfirmarAgendamentoFormProps } from "../types/agendamentos"
import CampoSelecao from "./CampoSelecao"
import CampoTextoLongo from "./CampoTextoLongo"

/** RF4: o admin escolhe o mecânico; a API confirma e abre a OS na mesma transação. */
export default function ConfirmarAgendamentoForm({ id, mecanicos }: ConfirmarAgendamentoFormProps) {
  const [estado, acao, pendente] = useActionState(confirmarAgendamento, estadoInicial)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ConfirmacaoEntrada>({
    resolver: zodResolver(confirmacaoSchema),
    defaultValues: { mecanicoId: "", observacao: "" },
    mode: "onBlur",
    reValidateMode: "onChange",
  })

  const enviar = handleSubmit((dados) => {
    startTransition(() => acao({ id, dados }))
  })

  const opcoes = mecanicos.map((mecanico) => ({ valor: String(mecanico.id), rotulo: mecanico.nome }))

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-4">
      <MensagemFormulario estado={estado} />

      <CampoSelecao
        id="mecanicoId"
        rotulo="Mecânico responsável"
        textoVazio="Selecione o mecânico"
        opcoes={opcoes}
        erro={errors.mecanicoId?.message ?? estado.erros?.mecanicoId?.[0]}
        {...register("mecanicoId")}
      />

      <CampoTextoLongo
        id="observacao-confirmacao"
        rotulo="Observação (opcional)"
        rows={3}
        maxLength={300}
        dica="O cliente vê esta observação. Até 300 caracteres."
        erro={errors.observacao?.message ?? estado.erros?.observacao?.[0]}
        {...register("observacao")}
      />

      <BotaoEnviar
        enviando={pendente || isSubmitting}
        rotulo="Confirmar e abrir a OS"
        rotuloEnviando="Confirmando..."
      />
    </form>
  )
}
