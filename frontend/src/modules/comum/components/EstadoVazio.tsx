import { EstadoVazioProps } from "../types/comum"

export default function EstadoVazio({ titulo, descricao, acao }: EstadoVazioProps) {
  return (
    <div className="mt-6 flex flex-col items-center gap-2 rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-10 text-center">
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-10 text-marca-600" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="12" cy="12" r="8" />
        <circle cx="12" cy="12" r="2.5" />
        <path d="M12 4v5.5M12 14.5V20M4 12h5.5M14.5 12H20" strokeLinecap="round" />
      </svg>
      <p className="text-base font-semibold text-zinc-900">{titulo}</p>
      <p className="max-w-md text-sm text-zinc-600">{descricao}</p>
      {acao ? <div className="mt-3">{acao}</div> : null}
    </div>
  )
}