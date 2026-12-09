// o fuso fixo mostra a hora da oficina mesmo se o servidor do Next rodar em outro fuso
const formatoData = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
})

const formatoHora = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo",
  hour: "2-digit",
  minute: "2-digit",
})

const formatoMoeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })

/** 663.4 vira "R$ 663,40". */
export function formatarMoeda(valor: number) {
  return formatoMoeda.format(valor)
}

/** "2026-10-09T11:00:00.000Z" vira "09/10/2026". */
export function formatarData(data: string | Date) {
  return formatoData.format(new Date(data))
}

/** "2026-10-09T11:00:00.000Z" vira "09/10/2026 às 08:00". */
export function formatarDataHora(data: string | Date) {
  const valor = new Date(data)
  return `${formatoData.format(valor)} às ${formatoHora.format(valor)}`
}

/** "ABC1D23" vira "ABC-1D23"; texto fora do formato de placa volta como veio. */
export function formatarPlaca(placa: string) {
  const limpa = placa.replace(/[^a-z0-9]/gi, "").toUpperCase()
  if (limpa.length !== 7) {
    return placa
  }
  return `${limpa.slice(0, 3)}-${limpa.slice(3)}`
}