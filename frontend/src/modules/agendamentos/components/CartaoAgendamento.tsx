import Link from "next/link"
import { formatarDataHora, ROTULOS_TIPO } from "../services/formatacao"
import { CartaoAgendamentoProps } from "../types/agendamentos"
import SeloStatus from "./SeloStatus"

export default function CartaoAgendamento({ agendamento, mostrarCliente }: CartaoAgendamentoProps) {
  const { veiculo } = agendamento

  return (
    <Link
      href={`/agendamentos/${agendamento.id}`}
      className="block rounded-xl border border-zinc-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            {formatarDataHora(agendamento.dataHora)}
          </p>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {veiculo.marca} {veiculo.modelo} · {veiculo.placa}
          </p>
        </div>
        <SeloStatus status={agendamento.status} />
      </div>
      <p className="mt-2 line-clamp-2 text-sm text-zinc-700 dark:text-zinc-300">
        <span className="font-medium">{ROTULOS_TIPO[agendamento.tipo]}:</span>{" "}
        {agendamento.descricao}
      </p>
      {mostrarCliente ? (
        <p className="mt-2 text-xs text-zinc-500">Cliente: {agendamento.cliente.nome}</p>
      ) : null}
    </Link>
  )
}
