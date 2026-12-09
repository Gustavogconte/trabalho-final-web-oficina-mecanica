/** Endereço da lista com a busca e a página; a página 1 e a busca vazia ficam fora da URL. */
export function hrefDaLista(busca: string | undefined, pagina: number) {
  const parametros = new URLSearchParams()
  if (busca) {
    parametros.set("busca", busca)
  }
  if (pagina > 1) {
    parametros.set("pagina", String(pagina))
  }
  const consulta = parametros.toString()
  return consulta ? `/veiculos?${consulta}` : "/veiculos"
}

/** Endereço de uma página do histórico do veículo. */
export function hrefDoHistorico(idVeiculo: number, pagina: number) {
  const base = `/veiculos/${idVeiculo}/historico`
  return pagina > 1 ? `${base}?pagina=${pagina}` : base
}

const ROTULOS: Record<string, string> = {
  // status da ordem de serviço
  aberta: "Aberta",
  em_diagnostico: "Em diagnóstico",
  aguardando_aprovacao: "Aguardando aprovação",
  aprovada: "Aprovada",
  em_execucao: "Em execução",
  concluida: "Concluída",
  cancelada: "Cancelada",
  // status do orçamento
  pendente: "Pendente",
  aprovado: "Aprovado",
  rejeitado: "Rejeitado",
  // tipo do agendamento e do item do orçamento
  manutencao: "Manutenção",
  reparacao: "Reparação",
  peca: "Peça",
  servico: "Serviço",
}

/** "em_diagnostico" vira "Em diagnóstico"; valor desconhecido aparece como veio. */
export function rotulo(valor: string) {
  return ROTULOS[valor] ?? valor
}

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

/** "2026-10-09T11:00:00.000Z" vira "09/10/2026". */
export function formatarData(iso: string) {
  return formatoData.format(new Date(iso))
}

/** "2026-10-09T11:00:00.000Z" vira "09/10/2026 às 08:00". */
export function formatarDataHora(iso: string) {
  const data = new Date(iso)
  return `${formatoData.format(data)} às ${formatoHora.format(data)}`
}

/** 663.4 vira "R$ 663,40". */
export function formatarMoeda(valor: number) {
  return formatoMoeda.format(valor)
}
