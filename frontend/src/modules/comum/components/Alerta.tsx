import { AlertaProps, TipoAlerta } from "../types/comum"

const ESTILOS: Record<TipoAlerta, { classe: string; icone: string }> = {
  sucesso: { classe: "border-emerald-300 bg-emerald-50 text-emerald-900", icone: "✓" },
  erro: { classe: "border-red-300 bg-red-50 text-red-900", icone: "!" },
  aviso: { classe: "border-amber-300 bg-amber-50 text-amber-900", icone: "!" },
  info: { classe: "border-sky-300 bg-sky-50 text-sky-900", icone: "i" },
}

/** Erro é anunciado na hora (alert); os outros tipos esperam o leitor de tela terminar (status). */
export default function Alerta({ tipo = "info", titulo, children }: AlertaProps) {
  const { classe, icone } = ESTILOS[tipo]

  return (
    <div role={tipo === "erro" ? "alert" : "status"} className={`flex gap-3 rounded-lg border px-4 py-3 text-sm ${classe}`}>
      <span
        aria-hidden="true"
        className="flex size-5 shrink-0 items-center justify-center rounded-full border border-current text-xs font-bold"
      >
        {icone}
      </span>
      <div>
        {titulo ? <p className="font-semibold">{titulo}</p> : null}
        <div className={titulo ? "mt-0.5" : undefined}>{children}</div>
      </div>
    </div>
  )
}