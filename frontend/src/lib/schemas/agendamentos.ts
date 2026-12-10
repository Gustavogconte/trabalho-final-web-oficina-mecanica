import { z } from "zod"
import { paginadoSchema } from "./comum"

export const TIPOS_AGENDAMENTO = ["manutencao", "reparacao"] as const

export type TipoAgendamento = (typeof TIPOS_AGENDAMENTO)[number]

export const STATUS_AGENDAMENTO = ["solicitado", "confirmado", "cancelado", "concluido"] as const

export type StatusAgendamento = (typeof STATUS_AGENDAMENTO)[number]

export const tipoAgendamentoSchema = z.enum(TIPOS_AGENDAMENTO)

export const statusAgendamentoSchema = z.enum(STATUS_AGENDAMENTO)

/** A hora escolhida no formulário é a hora da oficina (Santa Helena, PR). */
export const FUSO_DA_OFICINA = "America/Sao_Paulo"

/**
 * Lê "AAAA-MM-DDTHH:mm", o valor do input datetime-local.
 * Confere cada parte porque o Date aceita datas que não existem (30/02 vira 02/03).
 */
function lerDataHoraLocal(valor: string) {
  const partes = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(valor)
  if (!partes) {
    return null
  }
  const [ano, mes, dia, hora, minuto] = partes.slice(1).map(Number)
  const data = new Date(Date.UTC(ano, mes - 1, dia, hora, minuto))
  const existe =
    data.getUTCMonth() === mes - 1 &&
    data.getUTCDate() === dia &&
    data.getUTCHours() === hora &&
    data.getUTCMinutes() === minuto
  return existe ? data : null
}

/** Deslocamento do fuso da oficina naquela data, por exemplo "-03:00". */
function deslocamentoDaOficina(data: Date) {
  const fuso = new Intl.DateTimeFormat("en-US", {
    timeZone: FUSO_DA_OFICINA,
    timeZoneName: "longOffset",
  })
    .formatToParts(data)
    .find((parte) => parte.type === "timeZoneName")?.value
  // "GMT-03:00" vira "-03:00"; no UTC alguns ambientes escrevem só "GMT"
  return fuso && fuso !== "GMT" ? fuso.slice(3) : "+00:00"
}

/**
 * "2026-12-15T09:00" (hora da oficina) vira "2026-12-15T09:00:00-03:00", o formato da API.
 * Recebe o valor já validado pelo schema.
 */
export function comFusoDaOficina(dataHoraLocal: string) {
  const data = lerDataHoraLocal(dataHoraLocal)
  if (!data) {
    throw new Error(`Data e hora inválidas: ${dataHoraLocal}`)
  }
  return `${dataHoraLocal}:00${deslocamentoDaOficina(data)}`
}

// ---------- Respostas da API ----------

const dataIsoSchema = z.iso.datetime()

/** Veículo como vem dentro do agendamento e na lista de GET /veiculos. */
export const veiculoResumoSchema = z.object({
  id: z.number().int(),
  marca: z.string(),
  modelo: z.string(),
  placa: z.string(),
  anoFabricacao: z.number().int(),
})

export type VeiculoResumo = z.infer<typeof veiculoResumoSchema>

/** Cliente ou mecânico dentro do agendamento e na lista de GET /usuarios. */
export const pessoaResumoSchema = z.object({
  id: z.number().int(),
  nome: z.string(),
  email: z.string().optional(),
  telefone: z.string().nullish(),
})

export type PessoaResumo = z.infer<typeof pessoaResumoSchema>

export const ordemServicoResumoSchema = z.object({
  id: z.number().int(),
  status: z.string(),
  mecanicoId: z.number().int(),
  mecanico: pessoaResumoSchema.optional(),
})

export type OrdemServicoResumo = z.infer<typeof ordemServicoResumoSchema>

/** Agendamento como a API grava (resposta de POST /agendamentos). */
export const agendamentoSchema = z.object({
  id: z.number().int(),
  veiculoId: z.number().int(),
  clienteId: z.number().int(),
  dataHora: dataIsoSchema,
  tipo: tipoAgendamentoSchema,
  descricao: z.string(),
  status: statusAgendamentoSchema,
  observacao: z.string().nullable(),
  criadoEm: dataIsoSchema,
})

export type Agendamento = z.infer<typeof agendamentoSchema>

/** Item de GET /agendamentos, com veículo e cliente. */
export const agendamentoListaSchema = agendamentoSchema.extend({
  veiculo: veiculoResumoSchema,
  cliente: pessoaResumoSchema,
})

export type AgendamentoLista = z.infer<typeof agendamentoListaSchema>

/** GET /agendamentos/:id e PATCH /agendamentos/:id/status: também a OS, se já existir. */
export const agendamentoDetalheSchema = agendamentoListaSchema.extend({
  ordemServico: ordemServicoResumoSchema.nullable(),
})

export type AgendamentoDetalhe = z.infer<typeof agendamentoDetalheSchema>

export const agendamentosPaginadosSchema = paginadoSchema(agendamentoListaSchema)

export const veiculosPaginadosSchema = paginadoSchema(veiculoResumoSchema)

export const pessoasPaginadasSchema = paginadoSchema(pessoaResumoSchema)

// ---------- Filtros da lista (vêm da URL) ----------

/** Valor inválido na URL é ignorado em vez de quebrar a página. */
export const filtrosAgendamentosSchema = z.object({
  status: statusAgendamentoSchema.optional().catch(undefined),
  data: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .catch(undefined),
  pagina: z.coerce.number().int().min(1).catch(1),
  // o calendário é a visão padrão; a lista continua com os filtros e a paginação
  visao: z.enum(["calendario", "lista"]).catch("calendario"),
  // mês mostrado no calendário (AAAA-MM); sem ele, vale o mês atual
  mes: z
    .string()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/)
    .optional()
    .catch(undefined),
})

export type FiltrosAgendamentos = z.infer<typeof filtrosAgendamentosSchema>

// ---------- Formulários ----------

const idSelecionado = (mensagem: string) => z.string().regex(/^[1-9]\d*$/, mensagem)

const observacaoSchema = z
  .string()
  .trim()
  .max(300, "A observação pode ter no máximo 300 caracteres")
  .optional()

export const novoAgendamentoSchema = z.object({
  veiculoId: idSelecionado("Escolha o veículo"),
  dataHora: z
    .string()
    .min(1, "Informe a data e a hora")
    .refine((valor) => lerDataHoraLocal(valor) !== null, "Informe uma data e hora válidas")
    .refine(
      (valor) =>
        lerDataHoraLocal(valor) === null || Date.parse(comFusoDaOficina(valor)) > Date.now(),
      "Escolha uma data e hora no futuro"
    ),
  tipo: z.enum(TIPOS_AGENDAMENTO, "Escolha o tipo de serviço"),
  descricao: z
    .string()
    .trim()
    .min(5, "Descreva o serviço com ao menos 5 caracteres")
    .max(500, "A descrição pode ter no máximo 500 caracteres"),
})

export type NovoAgendamentoEntrada = z.infer<typeof novoAgendamentoSchema>

export const confirmacaoSchema = z.object({
  mecanicoId: idSelecionado("Escolha o mecânico responsável"),
  observacao: observacaoSchema,
})

export type ConfirmacaoEntrada = z.infer<typeof confirmacaoSchema>

export const cancelamentoSchema = z.object({
  observacao: observacaoSchema,
})

export type CancelamentoEntrada = z.infer<typeof cancelamentoSchema>

/** Id que chega às Server Actions: vem do navegador, então também é conferido. */
export const idAgendamentoSchema = z.number().int().positive()
