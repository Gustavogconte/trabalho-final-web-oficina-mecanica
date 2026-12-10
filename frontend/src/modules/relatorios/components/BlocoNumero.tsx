type BlocoNumeroProps = {
  rotulo: string
  valor: string
  detalhe?: string
}

/** Um número em destaque (stat tile): o rótulo explica, o valor é o protagonista. */
export default function BlocoNumero({ rotulo, valor, detalhe }: BlocoNumeroProps) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
      <p className="text-sm font-medium text-zinc-600">{rotulo}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums text-zinc-950 sm:text-3xl">{valor}</p>
      {detalhe ? <p className="mt-1 text-xs text-zinc-500">{detalhe}</p> : null}
    </div>
  )
}
