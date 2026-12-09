const fuso = "America/Sao_Paulo"

export function formatarMoeda(valor: number) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(valor)
}

export function formatarData(valor: string | Date) {
  return new Intl.DateTimeFormat("pt-BR", { timeZone: fuso, day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(valor))
}

export function formatarDataHora(valor: string | Date) {
  return new Intl.DateTimeFormat("pt-BR", { timeZone: fuso, day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(valor))
}

export function formatarPlaca(placa: string) {
  const normalizada = placa.toUpperCase().replace(/-/g, "")
  return normalizada.length === 7 ? `${normalizada.slice(0, 3)}-${normalizada.slice(3)}` : placa
}
