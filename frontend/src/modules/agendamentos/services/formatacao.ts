import {
  type FiltrosAgendamentos,
  FUSO_DA_OFICINA,
  type StatusAgendamento,
  type TipoAgendamento,
} from "@/lib/schemas/agendamentos"

/** Endereço da lista com os filtros; a página 1 e os filtros vazios ficam fora da URL. */
export function hrefDaLista(filtros: Partial<FiltrosAgendamentos>) {
  // sem visao=lista a página abre no calendário
  const parametros = new URLSearchParams({ visao: "lista" })
  if (filtros.status) {
    parametros.set("status", filtros.status)
  }
  if (filtros.data) {
    parametros.set("data", filtros.data)
  }
  if (filtros.pagina && filtros.pagina > 1) {
    parametros.set("pagina", String(filtros.pagina))
  }
  return `/agendamentos?${parametros}`
}

/** Link do calendário num mês (AAAA-MM). */
export function hrefDoCalendario(mes: string) {
  return `/agendamentos?mes=${mes}`
}

export const ROTULOS_STATUS: Record<StatusAgendamento, string> = {
  solicitado: "Solicitado",
  confirmado: "Confirmado",
  cancelado: "Cancelado",
  concluido: "Concluído",
}

export const ROTULOS_TIPO: Record<TipoAgendamento, string> = {
  manutencao: "Manutenção",
  reparacao: "Reparação",
}

const ROTULOS_STATUS_OS: Record<string, string> = {
  aberta: "Aberta",
  em_diagnostico: "Em diagnóstico",
  aguardando_aprovacao: "Aguardando aprovação",
  aprovada: "Aprovada",
  em_execucao: "Em execução",
  concluida: "Concluída",
  cancelada: "Cancelada",
}

export function rotuloStatusOrdemServico(status: string) {
  return ROTULOS_STATUS_OS[status] ?? status
}

// o fuso fixo mantém a hora da oficina mesmo se o servidor do Next rodar em UTC
const formatoData = new Intl.DateTimeFormat("pt-BR", {
  timeZone: FUSO_DA_OFICINA,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
})

const formatoHora = new Intl.DateTimeFormat("pt-BR", {
  timeZone: FUSO_DA_OFICINA,
  hour: "2-digit",
  minute: "2-digit",
})

/** "2026-12-15T12:00:00.000Z" vira "15/12/2026 às 09:00", na hora da oficina. */
export function formatarDataHora(iso: string) {
  const data = new Date(iso)
  return `${formatoData.format(data)} às ${formatoHora.format(data)}`
}

/** Agora na hora da oficina, no formato do input datetime-local ("2026-12-15T09:00"). */
export function agoraNaOficina() {
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: FUSO_DA_OFICINA,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date())
  const parte = (tipo: Intl.DateTimeFormatPartTypes) =>
    partes.find((item) => item.type === tipo)?.value ?? "00"
  return `${parte("year")}-${parte("month")}-${parte("day")}T${parte("hour")}:${parte("minute")}`
}
