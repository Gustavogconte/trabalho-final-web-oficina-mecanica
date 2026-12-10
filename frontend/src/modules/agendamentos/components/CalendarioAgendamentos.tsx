import Link from "next/link"
import { type AgendamentoLista, FUSO_DA_OFICINA, STATUS_AGENDAMENTO } from "@/lib/schemas/agendamentos"
import { hrefDaLista, hrefDoCalendario, ROTULOS_STATUS } from "../services/formatacao"
import { CORES_STATUS } from "./SeloStatus"

type CalendarioAgendamentosProps = {
  /** Mês mostrado, no formato AAAA-MM. */
  mes: string
  agendamentos: AgendamentoLista[]
  mostrarCliente: boolean
}

const DIAS_DA_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]

// dia e hora sempre no fuso da oficina: um horário das 22h não pode cair no dia seguinte
const formatoDia = new Intl.DateTimeFormat("en-CA", { timeZone: FUSO_DA_OFICINA, year: "numeric", month: "2-digit", day: "2-digit" })
const formatoHora = new Intl.DateTimeFormat("pt-BR", { timeZone: FUSO_DA_OFICINA, hour: "2-digit", minute: "2-digit" })
const formatoMes = new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", month: "long", year: "numeric" })

/** "2026-12-07": a chave do dia na hora da oficina. */
export function diaNaOficina(data: Date) {
  return formatoDia.format(data)
}

/** Soma (ou subtrai) meses a um "AAAA-MM". */
function somarMeses(mes: string, quantidade: number) {
  const [ano, numero] = mes.split("-").map(Number)
  const data = new Date(Date.UTC(ano, numero - 1 + quantidade, 1))
  return `${data.getUTCFullYear()}-${String(data.getUTCMonth() + 1).padStart(2, "0")}`
}

const CLASSE_NAVEGACAO =
  "inline-flex h-9 items-center rounded-md border border-zinc-300 bg-white px-3 text-sm font-medium text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"

/** Calendário do mês: cada dia mostra os horários, com a cor do status; o número do dia abre a lista daquele dia. */
export default function CalendarioAgendamentos({ mes, agendamentos, mostrarCliente }: CalendarioAgendamentosProps) {
  const [ano, numeroMes] = mes.split("-").map(Number)
  const primeiroDiaDaSemana = new Date(Date.UTC(ano, numeroMes - 1, 1)).getUTCDay()
  const diasNoMes = new Date(Date.UTC(ano, numeroMes, 0)).getUTCDate()
  const hoje = diaNaOficina(new Date())
  const titulo = formatoMes.format(new Date(Date.UTC(ano, numeroMes - 1, 15)))

  // agrupa por dia, do horário mais cedo para o mais tarde
  const porDia = new Map<string, AgendamentoLista[]>()
  for (const agendamento of [...agendamentos].sort((a, b) => a.dataHora.localeCompare(b.dataHora))) {
    const dia = diaNaOficina(new Date(agendamento.dataHora))
    porDia.set(dia, [...(porDia.get(dia) ?? []), agendamento])
  }

  const celulas: (string | null)[] = [
    ...Array.from({ length: primeiroDiaDaSemana }, () => null),
    ...Array.from({ length: diasNoMes }, (_, i) => `${mes}-${String(i + 1).padStart(2, "0")}`),
  ]

  return (
    <section aria-labelledby="titulo-calendario" className="mt-6 rounded-xl border border-zinc-200 bg-white p-3 sm:p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="titulo-calendario" className="text-lg font-semibold capitalize text-zinc-900 dark:text-zinc-100">
          {titulo}
          <span className="ml-2 text-sm font-normal normal-case text-zinc-500">
            {agendamentos.length} {agendamentos.length === 1 ? "agendamento" : "agendamentos"}
          </span>
        </h2>
        <nav aria-label="Trocar de mês" className="flex gap-2">
          <Link href={hrefDoCalendario(somarMeses(mes, -1))} className={CLASSE_NAVEGACAO} aria-label="Mês anterior">&larr;</Link>
          <Link href={hrefDoCalendario(hoje.slice(0, 7))} className={CLASSE_NAVEGACAO}>Hoje</Link>
          <Link href={hrefDoCalendario(somarMeses(mes, 1))} className={CLASSE_NAVEGACAO} aria-label="Próximo mês">&rarr;</Link>
        </nav>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-px overflow-hidden rounded-lg border border-zinc-200 bg-zinc-200 dark:border-zinc-800 dark:bg-zinc-800">
        {DIAS_DA_SEMANA.map((dia) => (
          <div key={dia} aria-hidden="true" className="bg-zinc-50 py-2 text-center text-xs font-semibold uppercase text-zinc-600 dark:bg-zinc-950 dark:text-zinc-400">
            {dia}
          </div>
        ))}
        {celulas.map((dia, indice) => {
          if (!dia) {
            return <div key={`vazio-${indice}`} className="min-h-20 bg-zinc-50 sm:min-h-28 dark:bg-zinc-950" aria-hidden="true" />
          }
          const doDia = porDia.get(dia) ?? []
          const eHoje = dia === hoje
          return (
            <div key={dia} className="flex min-h-20 min-w-0 flex-col gap-1 bg-white p-1 sm:min-h-28 sm:p-1.5 dark:bg-zinc-900">
              <Link
                href={hrefDaLista({ data: dia })}
                aria-label={`${Number(dia.slice(8))}${eHoje ? " (hoje)" : ""}: ${doDia.length} ${doDia.length === 1 ? "agendamento" : "agendamentos"}`}
                className={`inline-flex h-6 w-6 items-center justify-center self-start rounded-full text-xs font-semibold hover:bg-zinc-200 dark:hover:bg-zinc-700 ${eHoje ? "bg-orange-600 text-white hover:bg-orange-700" : "text-zinc-700 dark:text-zinc-300"}`}
              >
                {Number(dia.slice(8))}
              </Link>
              <ul className="flex min-w-0 flex-col gap-1">
                {doDia.map((agendamento) => {
                  const hora = formatoHora.format(new Date(agendamento.dataHora))
                  const veiculo = `${agendamento.veiculo.marca} ${agendamento.veiculo.modelo}`
                  const quem = mostrarCliente ? ` · ${agendamento.cliente.nome}` : ""
                  return (
                    <li key={agendamento.id} className="min-w-0">
                      <Link
                        href={`/agendamentos/${agendamento.id}`}
                        title={`${hora} · ${veiculo}${quem} · ${ROTULOS_STATUS[agendamento.status]}`}
                        className={`block truncate rounded px-1 py-0.5 text-[11px] font-medium leading-tight hover:ring-2 hover:ring-zinc-400 sm:text-xs ${CORES_STATUS[agendamento.status]}`}
                      >
                        {hora}
                        <span className="hidden sm:inline"> {agendamento.veiculo.modelo}{quem}</span>
                        <span className="sr-only"> {veiculo}{quem}, {ROTULOS_STATUS[agendamento.status]}</span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
      </div>

      <ul aria-label="Legenda dos status" className="mt-3 flex flex-wrap gap-2">
        {STATUS_AGENDAMENTO.map((status) => (
          <li key={status} className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${CORES_STATUS[status]}`}>
            {ROTULOS_STATUS[status]}
          </li>
        ))}
      </ul>
    </section>
  )
}
