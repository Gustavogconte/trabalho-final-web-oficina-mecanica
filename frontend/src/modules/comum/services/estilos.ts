import type { TamanhoBotao, VarianteBotao } from "../types/comum"

const VARIANTES: Record<VarianteBotao, string> = {
  primario: "bg-marca-700 text-white shadow-sm hover:bg-marca-800",
  secundario: "border border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-100",
  perigo: "bg-red-700 text-white shadow-sm hover:bg-red-800",
  fantasma: "text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900",
}

const TAMANHOS: Record<TamanhoBotao, string> = {
  normal: "px-4 py-2.5 text-sm",
  grande: "px-6 py-3 text-base",
}

/** Classes do botão, para usar também em links que têm cara de botão. */
export function classeBotao(variante: VarianteBotao = "primario", tamanho: TamanhoBotao = "normal") {
  return `inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTES[variante]} ${TAMANHOS[tamanho]}`
}

/** Borda e anel do campo de formulário, com ou sem erro. */
export function classeCampo(erro?: string) {
  return `w-full rounded-lg border bg-white px-3 py-2 text-base text-zinc-900 outline-none transition-colors focus:ring-2 ${
    erro
      ? "border-red-600 focus:ring-red-200"
      : "border-zinc-300 focus:border-marca-600 focus:ring-marca-100"
  }`
}

/** Liga a dica ou o erro ao campo por aria-describedby. */
export function idsDescricao(id: string, erro?: string, dica?: string) {
  const idErro = `${id}-erro`
  const idDica = `${id}-dica`
  return { idErro, idDica, descricao: erro ? idErro : dica ? idDica : undefined }
}