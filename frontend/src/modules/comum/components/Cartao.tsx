import { CartaoProps } from "../types/comum"

export default function Cartao({ titulo, descricao, acao, children, className = "" }: CartaoProps) {
  return (
    <section className={`rounded-xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6 ${className}`}>
      {titulo || acao ? (
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            {titulo ? <h2 className="text-lg font-semibold text-zinc-900">{titulo}</h2> : null}
            {descricao ? <p className="mt-1 text-sm text-zinc-600">{descricao}</p> : null}
          </div>
          {acao}
        </div>
      ) : null}
      {children ? <div className={titulo || acao ? "mt-4" : undefined}>{children}</div> : null}
    </section>
  )
}