"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import Link from "next/link"
import { startTransition, useActionState } from "react"
import { useForm } from "react-hook-form"
import { estadoInicial } from "@/lib/acoes"
import { ANO_MAXIMO, ANO_MINIMO, type VeiculoForm, veiculoFormSchema } from "@/lib/schemas/veiculos"
import BotaoEnviar from "@/modules/auth/components/BotaoEnviar"
import CampoTexto from "@/modules/auth/components/CampoTexto"
import MensagemFormulario from "@/modules/auth/components/MensagemFormulario"
import { FormularioVeiculoProps } from "../types/veiculos"

const VAZIO: VeiculoForm = { marca: "", modelo: "", placa: "", anoFabricacao: "" }

/** O mesmo formulário serve para cadastrar e para editar; quem decide é a action recebida. */
export default function FormularioVeiculo({
  acao,
  valoresIniciais,
  rotuloBotao,
  rotuloEnviando,
  voltarPara,
}: FormularioVeiculoProps) {
  const [estado, enviarParaAcao, pendente] = useActionState(acao, estadoInicial)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<VeiculoForm>({
    resolver: zodResolver(veiculoFormSchema),
    defaultValues: valoresIniciais ?? VAZIO,
    mode: "onBlur",
    reValidateMode: "onChange",
  })

  // só chega aqui se o schema aprovou; a action valida de novo no servidor
  const enviar = handleSubmit((dados) => {
    startTransition(() => enviarParaAcao(dados))
  })

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-5">
      <MensagemFormulario estado={estado} />

      <div className="grid gap-5 sm:grid-cols-2">
        <CampoTexto
          id="marca"
          rotulo="Marca"
          autoComplete="off"
          maxLength={50}
          erro={errors.marca?.message ?? estado.erros?.marca?.[0]}
          {...register("marca")}
        />
        <CampoTexto
          id="modelo"
          rotulo="Modelo"
          autoComplete="off"
          maxLength={80}
          erro={errors.modelo?.message ?? estado.erros?.modelo?.[0]}
          {...register("modelo")}
        />
        <CampoTexto
          id="placa"
          rotulo="Placa"
          autoComplete="off"
          maxLength={8}
          dica="ABC1234 ou ABC1D23, com ou sem hífen."
          // a placa repetida volta da API (409) em estado.erros.placa
          erro={errors.placa?.message ?? estado.erros?.placa?.[0]}
          {...register("placa")}
        />
        <CampoTexto
          id="anoFabricacao"
          rotulo="Ano de fabricação"
          inputMode="numeric"
          maxLength={4}
          dica={`De ${ANO_MINIMO} até ${ANO_MAXIMO}.`}
          erro={errors.anoFabricacao?.message ?? estado.erros?.anoFabricacao?.[0]}
          {...register("anoFabricacao")}
        />
      </div>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
        <Link
          href={voltarPara}
          className="rounded-md px-4 py-2.5 text-center text-sm font-semibold text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          Cancelar
        </Link>
        <div className="sm:w-56">
          <BotaoEnviar enviando={pendente || isSubmitting} rotulo={rotuloBotao} rotuloEnviando={rotuloEnviando} />
        </div>
      </div>
    </form>
  )
}
