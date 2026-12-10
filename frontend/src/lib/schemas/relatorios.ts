import { z } from "zod"
import { paginadoSchema } from "./comum"

const contagemSchema = z.object({ status: z.string(), total: z.number().int() })

const resumoComumSchema = z.object({
  ordensPorStatus: z.array(contagemSchema),
  orcamentosPorStatus: z.array(contagemSchema),
  valorAprovado: z.number(),
  valorPendente: z.number(),
  taxaAprovacao: z.number().nullable(),
  concluidasNoMes: z.number().int(),
})

/** GET /relatorios/resumo: o admin recebe a oficina; o mecânico, as próprias OS e a fila. */
export const resumoSchema = z.discriminatedUnion("escopo", [
  resumoComumSchema.extend({
    escopo: z.literal("oficina"),
    agendamentosPorStatus: z.array(contagemSchema),
    totais: z.object({ clientes: z.number().int(), mecanicos: z.number().int(), veiculos: z.number().int() }),
    mecanicos: z.array(z.object({
      id: z.number().int(), nome: z.string(), total: z.number().int(), concluidas: z.number().int(), emAndamento: z.number().int(),
    })),
  }),
  resumoComumSchema.extend({
    escopo: z.literal("mecanico"),
    fila: z.array(z.object({
      id: z.number().int(), status: z.string(), dataHora: z.string(),
      veiculo: z.object({ marca: z.string(), modelo: z.string(), placa: z.string() }),
    })),
  }),
])
export type Resumo = z.infer<typeof resumoSchema>
export type Contagem = z.infer<typeof contagemSchema>

export const clienteResumoSchema = z.object({
  id: z.number().int(), nome: z.string(), email: z.string(), telefone: z.string().nullable(),
  criadoEm: z.string(), veiculos: z.number().int(), atendimentos: z.number().int(),
})
export const clientesPaginadosSchema = paginadoSchema(clienteResumoSchema)

export const filtroClientesSchema = z.object({ pagina: z.coerce.number().int().min(1).catch(1) })
