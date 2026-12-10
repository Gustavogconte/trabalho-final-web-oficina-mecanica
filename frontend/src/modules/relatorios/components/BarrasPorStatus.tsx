import type { Contagem } from "@/lib/schemas/relatorios"
import { rotuloDoStatus } from "@/modules/comum"

type BarrasPorStatusProps = {
  contagens: Contagem[]
  /** Nome do que está sendo contado, para o texto de apoio ("ordens de serviço"). */
  unidade: string
}

/**
 * Quantidade por status em barras horizontais de uma cor só:
 * quem identifica a barra é o rótulo escrito, e o número fica ao lado (a cor não carrega significado).
 * Passar o mouse mostra a parte do total; a lista (dl) também serve de tabela para leitor de tela.
 */
export default function BarrasPorStatus({ contagens, unidade }: BarrasPorStatusProps) {
  const total = contagens.reduce((soma, item) => soma + item.total, 0)
  const maior = Math.max(1, ...contagens.map((item) => item.total))
  if (!total) {
    return <p className="text-sm text-zinc-600">Nenhum registro de {unidade} ainda.</p>
  }
  return (
    <dl className="space-y-2.5">
      {contagens.map((item) => {
        const rotulo = rotuloDoStatus(item.status)
        const parte = Math.round((item.total / total) * 100)
        return (
          <div key={item.status} title={`${rotulo}: ${item.total} de ${total} ${unidade} (${parte}%)`} className="grid grid-cols-[minmax(0,9rem)_1fr_2.5rem] items-center gap-3 rounded-md px-1 py-0.5 hover:bg-zinc-50">
            <dt className="truncate text-sm text-zinc-700">{rotulo}</dt>
            <div aria-hidden="true" className="h-2 rounded-full bg-zinc-100">
              {item.total > 0 && <div className="h-2 rounded-full bg-orange-600" style={{ width: `${(item.total / maior) * 100}%` }} />}
            </div>
            <dd className="text-right text-sm font-semibold tabular-nums text-zinc-900">{item.total}</dd>
          </div>
        )
      })}
    </dl>
  )
}
