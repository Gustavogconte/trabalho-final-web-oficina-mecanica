import { EstadoVazioProps } from "../types/agendamentos"

export default function EstadoVazio({ titulo, descricao, acao }: EstadoVazioProps) {
  return (
    <div className="mt-6 flex flex-col items-center gap-2 rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-10 text-center dark:border-zinc-700 dark:bg-zinc-900">
      <p className="text-base font-semibold text-zinc-900 dark:text-zinc-100">{titulo}</p>
      <p className="max-w-md text-sm text-zinc-600 dark:text-zinc-400">{descricao}</p>
      {acao ? <div className="mt-3">{acao}</div> : null}
    </div>
  )
}
