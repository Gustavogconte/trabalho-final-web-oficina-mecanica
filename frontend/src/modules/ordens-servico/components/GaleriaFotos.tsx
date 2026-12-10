"use client"

import Image from "next/image"
import { type KeyboardEvent, type MouseEvent, useRef, useState } from "react"

type GaleriaFotosProps = {
  /** Endereços das fotos (Route Handler /ordens-servico/:id/fotos/:fotoId). */
  urls: string[]
}

/**
 * Miniaturas que abrem a foto ampliada na própria tela, sem mudar de página.
 * Usa o <dialog> do HTML: showModal() já cuida do foco, do Esc e do fundo escurecido.
 */
export default function GaleriaFotos({ urls }: GaleriaFotosProps) {
  const dialogo = useRef<HTMLDialogElement>(null)
  const [aberta, setAberta] = useState(0)

  function abrir(evento: MouseEvent<HTMLAnchorElement>, indice: number) {
    // sem JavaScript o link abre a foto normalmente; com ele, abre aqui mesmo
    evento.preventDefault()
    setAberta(indice)
    dialogo.current?.showModal()
  }

  function fechar() {
    dialogo.current?.close()
  }

  function passar(direcao: number) {
    setAberta((atual) => (atual + direcao + urls.length) % urls.length)
  }

  // clique no fundo escuro (fora da foto) fecha
  function cliqueNoFundo(evento: MouseEvent<HTMLDialogElement>) {
    if (evento.target === evento.currentTarget) fechar()
  }

  function teclas(evento: KeyboardEvent<HTMLDialogElement>) {
    if (urls.length < 2) return
    if (evento.key === "ArrowRight") passar(1)
    if (evento.key === "ArrowLeft") passar(-1)
  }

  const varias = urls.length > 1
  const classeBotao = "rounded-md bg-white/90 px-3 py-1.5 text-sm font-semibold text-zinc-900 hover:bg-white focus-visible:outline-2 focus-visible:outline-orange-500"

  return <>
    <ul className="mt-3 flex flex-wrap gap-2" aria-label="Fotos do diagnóstico">
      {urls.map((url, indice) => <li key={url}>
        <a href={url} onClick={(evento) => abrir(evento, indice)} className="block rounded-lg focus-visible:outline-2 focus-visible:outline-orange-600">
          <Image src={url} alt={`Foto ${indice + 1} do diagnóstico (ampliar)`} width={112} height={112} unoptimized className="h-28 w-28 rounded-lg border border-zinc-200 bg-white object-cover transition-opacity hover:opacity-90" />
        </a>
      </li>)}
    </ul>

    <dialog
      ref={dialogo}
      onClick={cliqueNoFundo}
      onKeyDown={teclas}
      aria-label={`Foto ${aberta + 1} de ${urls.length} do diagnóstico`}
      className="m-auto max-h-[92vh] max-w-[92vw] bg-transparent p-0 backdrop:bg-black/80"
    >
      <div className="flex flex-col items-center gap-3">
        <div className="flex w-full items-center justify-between gap-3">
          <p className="text-sm font-medium text-white">{varias ? `Foto ${aberta + 1} de ${urls.length}` : "Foto do diagnóstico"}</p>
          <button type="button" onClick={fechar} className={classeBotao} autoFocus>Fechar</button>
        </div>
        {/* key: troca a imagem inteira ao passar de foto */}
        <Image key={urls[aberta]} src={urls[aberta]} alt={`Foto ${aberta + 1} do diagnóstico ampliada`} width={1200} height={900} unoptimized className="h-auto max-h-[78vh] w-auto max-w-[90vw] rounded-lg object-contain" />
        {varias && <div className="flex gap-2">
          <button type="button" onClick={() => passar(-1)} className={classeBotao} aria-label="Foto anterior">&larr; Anterior</button>
          <button type="button" onClick={() => passar(1)} className={classeBotao} aria-label="Próxima foto">Próxima &rarr;</button>
        </div>}
      </div>
    </dialog>
  </>
}
