import Link from "next/link"
import { formatarDataHora, formatarPlaca } from "@/lib/formatadores"
import { BadgeStatus, type Status } from "@/modules/comum"

type ItemFila = { id: number; status: string; dataHora: string; veiculo: { marca: string; modelo: string; placa: string } }

/** As próximas OS do mecânico, da data mais próxima para a mais distante. */
export default function FilaMecanico({ fila }: { fila: ItemFila[] }) {
  if (!fila.length) {
    return <p className="text-sm text-zinc-600">Nenhuma ordem de serviço esperando por você. Bom trabalho!</p>
  }
  return (
    <ol className="divide-y divide-zinc-100">
      {fila.map((ordem) => (
        <li key={ordem.id}>
          <Link href={`/ordens-servico/${ordem.id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-lg px-2 py-3 hover:bg-zinc-50">
            <span>
              <span className="block font-medium text-zinc-900">OS #{ordem.id} · {ordem.veiculo.marca} {ordem.veiculo.modelo}</span>
              <span className="block text-sm text-zinc-600">{formatarPlaca(ordem.veiculo.placa)} · agendada para {formatarDataHora(ordem.dataHora)}</span>
            </span>
            <BadgeStatus status={ordem.status as Status} />
          </Link>
        </li>
      ))}
    </ol>
  )
}
