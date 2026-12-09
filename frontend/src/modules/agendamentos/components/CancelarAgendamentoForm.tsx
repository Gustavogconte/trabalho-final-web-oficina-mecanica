"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { startTransition, useActionState, useEffect, useRef, useState } from "react"
import { useForm } from "react-hook-form"
import { estadoInicial } from "@/lib/acoes"
import { type CancelamentoEntrada, cancelamentoSchema } from "@/lib/schemas/agendamentos"
import MensagemFormulario from "@/modules/auth/components/MensagemFormulario"
import { cancelarAgendamento } from "../services/agendamentosActions"
import { CancelarAgendamentoFormProps } from "../types/agendamentos"
import CampoTextoLongo from "./CampoTextoLongo"

/** Cancelar não tem volta: o primeiro clique só pede a confirmação. */
export default function CancelarAgendamentoForm({ id, comObservacao, aviso }: CancelarAgendamentoFormProps) {
  const [estado, acao, pendente] = useActionState(cancelarAgendamento, estadoInicial)
  const [confirmando, setConfirmando] = useState(false)
  const botaoConfirmar = useRef<HTMLButtonElement>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CancelamentoEntrada>({
    resolver: zodResolver(cancelamentoSchema),
    defaultValues: { observacao: "" },
    mode: "onBlur",
    reValidateMode: "onChange",
  })

  // o botão clicado some da tela, então o foco vai para a confirmação
  useEffect(() => {
    if (confirmando) {
      botaoConfirmar.current?.focus()
    }
  }, [confirmando])

  const enviar = handleSubmit((dados) => {
    startTransition(() => acao({ id, dados }))
  })

  const enviando = pendente || isSubmitting

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-4">
      <MensagemFormulario estado={estado} />

      {comObservacao ? (
        <CampoTextoLongo
          id="observacao-cancelamento"
          rotulo="Motivo (opcional)"
          rows={3}
          maxLength={300}
          dica="O cliente vê este motivo. Até 300 caracteres."
          erro={errors.observacao?.message ?? estado.erros?.observacao?.[0]}
          {...register("observacao")}
        />
      ) : null}

      {aviso ? <p className="text-sm text-zinc-600 dark:text-zinc-400">{aviso}</p> : null}

      {confirmando ? (
        <div className="flex flex-col gap-3 rounded-md border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950">
          <p className="text-sm font-medium text-red-800 dark:text-red-200">
            Tem certeza? O cancelamento não pode ser desfeito.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              ref={botaoConfirmar}
              type="submit"
              disabled={enviando}
              aria-busy={enviando}
              className="rounded-md bg-red-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {enviando ? "Cancelando..." : "Sim, cancelar"}
            </button>
            <button
              type="button"
              disabled={enviando}
              onClick={() => setConfirmando(false)}
              className="rounded-md px-4 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-white disabled:opacity-60 dark:text-zinc-300 dark:hover:bg-zinc-900"
            >
              Não, voltar
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirmando(true)}
          className="rounded-md border border-red-300 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 dark:border-red-800 dark:text-red-300 dark:hover:bg-red-950"
        >
          Cancelar agendamento
        </button>
      )}
    </form>
  )
}
