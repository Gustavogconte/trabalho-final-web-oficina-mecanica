import Link from "next/link"
import { CartaoVeiculoProps } from "../types/veiculos"

export default function CartaoVeiculo({ veiculo, mostrarDono }: CartaoVeiculoProps) {
  return (
    <article className="flex h-full flex-col justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div>
        <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
          {veiculo.marca} {veiculo.modelo}
        </h3>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Placa <span className="font-mono font-medium text-zinc-900 dark:text-zinc-100">{veiculo.placa}</span> ·
          Ano {veiculo.anoFabricacao}
        </p>
        {mostrarDono && veiculo.cliente ? (
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Dono: {veiculo.cliente.nome}</p>
        ) : null}
      </div>
      <div className="flex gap-4 text-sm font-medium">
        <Link
          href={`/veiculos/${veiculo.id}`}
          className="text-zinc-900 underline underline-offset-4 hover:text-zinc-600 dark:text-zinc-100 dark:hover:text-zinc-300"
        >
          Ver detalhes
        </Link>
        <Link
          href={`/veiculos/${veiculo.id}/historico`}
          className="text-zinc-900 underline underline-offset-4 hover:text-zinc-600 dark:text-zinc-100 dark:hover:text-zinc-300"
        >
          Histórico
        </Link>
      </div>
    </article>
  )
}
