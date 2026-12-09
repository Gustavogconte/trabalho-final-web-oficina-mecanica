import Link from "next/link"
import { AvisoVeiculoProps } from "../types/veiculos"

const MENSAGENS: Record<string, string> = {
  cadastrado: "Veículo cadastrado.",
  editado: "Dados do veículo atualizados.",
  removido: "Veículo removido.",
}

/** Resultado da última ação, que chega pela URL depois do redirect (?aviso=). */
export default function AvisoVeiculo({ aviso, idVeiculo }: AvisoVeiculoProps) {
  const mensagem = aviso ? MENSAGENS[aviso] : undefined
  if (!mensagem) {
    return null
  }

  return (
    <p
      role="status"
      className="mt-6 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200"
    >
      {mensagem}{" "}
      {aviso === "cadastrado" && idVeiculo ? (
        <Link href={`/agendamentos/novo?veiculoId=${idVeiculo}`} className="font-semibold underline underline-offset-4">
          Pedir um agendamento para ele
        </Link>
      ) : null}
    </p>
  )
}
