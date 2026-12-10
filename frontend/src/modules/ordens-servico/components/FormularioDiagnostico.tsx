"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import Image from "next/image"
import { type ChangeEvent, startTransition, useActionState, useEffect, useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { estadoInicial } from "@/lib/acoes"
import { type DiagnosticoForm, diagnosticoFormSchema, fotosDiagnosticoSchema, TIPOS_FOTO } from "@/lib/schemas/ordens-servico"
import { AreaTexto, Botao } from "@/modules/comum"
import { registrarDiagnostico } from "../services/ordensServicoActions"

export default function FormularioDiagnostico({ id }: { id: number }) {
  const [estado, enviar, pendente] = useActionState(registrarDiagnostico.bind(null, id), estadoInicial)
  const { register, handleSubmit, formState: { errors } } = useForm<DiagnosticoForm>({
    resolver: zodResolver(diagnosticoFormSchema), defaultValues: { descricao: "", servicosNecessarios: "" }, mode: "onBlur",
  })
  // as fotos ficam fora do react-hook-form: são File, validados com o mesmo schema da Server Action
  const [fotos, setFotos] = useState<File[]>([])
  const [erroFotos, setErroFotos] = useState<string>()
  // a prévia usa uma URL temporária do navegador, liberada quando as fotos mudam
  const previas = useMemo(() => fotos.map((foto) => URL.createObjectURL(foto)), [fotos])
  useEffect(() => () => previas.forEach((url) => URL.revokeObjectURL(url)), [previas])

  function escolherFotos(evento: ChangeEvent<HTMLInputElement>) {
    const validacao = fotosDiagnosticoSchema.safeParse(Array.from(evento.target.files ?? []))
    if (!validacao.success) {
      setErroFotos(validacao.error.issues[0].message)
      setFotos([])
      evento.target.value = ""
      return
    }
    setErroFotos(undefined)
    setFotos(validacao.data)
  }

  // FormData: é o formato que leva arquivos até a Server Action
  const submeter = handleSubmit((dados) => {
    const formulario = new FormData()
    formulario.append("descricao", dados.descricao)
    formulario.append("servicosNecessarios", dados.servicosNecessarios)
    fotos.forEach((foto) => formulario.append("fotos", foto))
    startTransition(() => enviar(formulario))
  })

  return <form onSubmit={submeter} noValidate className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5">
    <h3 className="font-semibold text-zinc-950">Registrar diagnóstico</h3>
    <AreaTexto id="descricao" rotulo="O que foi constatado" rows={3} erro={errors.descricao?.message ?? estado.erros?.descricao?.[0]} {...register("descricao")} />
    <AreaTexto id="servicosNecessarios" rotulo="Serviços necessários" rows={3} erro={errors.servicosNecessarios?.message ?? estado.erros?.servicosNecessarios?.[0]} {...register("servicosNecessarios")} />
    <div className="flex flex-col gap-1">
      <label htmlFor="fotos" className="text-sm font-medium text-zinc-800">Fotos (opcional)</label>
      <input
        id="fotos" type="file" multiple accept={TIPOS_FOTO.join(",")} onChange={escolherFotos}
        aria-invalid={erroFotos ? true : undefined} aria-describedby={erroFotos ? "fotos-erro" : "fotos-dica"}
        className="text-sm text-zinc-700 file:mr-3 file:rounded-lg file:border-0 file:bg-zinc-900 file:px-4 file:py-2 file:font-semibold file:text-white hover:file:bg-zinc-700"
      />
      {erroFotos
        ? <p id="fotos-erro" role="alert" className="text-sm text-red-700">{erroFotos}</p>
        : <p id="fotos-dica" className="text-sm text-zinc-500">Até 3 fotos JPG, PNG ou WEBP, de até 2 MB cada.</p>}
      {previas.length > 0 && <ul className="mt-2 flex flex-wrap gap-2" aria-label="Fotos escolhidas">
        {previas.map((url, indice) => <li key={url}>
          <Image src={url} alt={`Foto ${indice + 1}: ${fotos[indice]?.name ?? ""}`} width={96} height={96} unoptimized className="h-24 w-24 rounded-lg border border-zinc-200 object-cover" />
        </li>)}
      </ul>}
    </div>
    {estado.mensagem && <p role="alert" className="text-sm text-red-700">{estado.mensagem}</p>}
    <Botao type="submit" carregando={pendente} rotuloCarregando="Salvando...">Salvar diagnóstico</Botao>
  </form>
}
