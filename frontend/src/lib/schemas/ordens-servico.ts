import { z } from "zod"
import { paginadoSchema } from "./comum"

export const statusOrdemServico = ["aberta", "em_diagnostico", "aguardando_aprovacao", "aprovada", "em_execucao", "concluida", "cancelada"] as const
export const statusOrdemSchema = z.enum(statusOrdemServico)
export const filtroOrdemSchema = z.object({
  status: statusOrdemSchema.optional().catch(undefined),
  pagina: z.coerce.number().int().min(1).catch(1),
})
export const diagnosticoSchema = z.object({
  id: z.number().int(), descricao: z.string(), servicosNecessarios: z.string(), criadoEm: z.string(),
})
export const itemOrdemOrcamentoSchema = z.object({
  id: z.number().int(), tipo: z.enum(["peca", "servico"]), descricao: z.string(),
  quantidade: z.number().int(), valorUnitario: z.number(), subtotal: z.number(),
})
export const orcamentoOrdemSchema = z.object({
  id: z.number().int(), status: z.enum(["pendente", "aprovado", "rejeitado"]),
  valorTotal: z.number(), observacao: z.string().nullable(), respondidoEm: z.string().nullable(),
  itens: z.array(itemOrdemOrcamentoSchema),
})
const pessoaOrdemSchema = z.object({ id: z.number().int(), nome: z.string() })
// o veículo da OS vem com o dono (cliente), só com id e nome
const veiculoOrdemSchema = z.object({
  id: z.number().int(), marca: z.string(), modelo: z.string(), placa: z.string(), anoFabricacao: z.number().int(),
  cliente: pessoaOrdemSchema,
})
export const ordemServicoSchema = z.object({
  id: z.number().int(), status: statusOrdemSchema, criadoEm: z.string(), concluidaEm: z.string().nullable(),
  veiculo: veiculoOrdemSchema,
  agendamento: z.object({ id: z.number().int(), dataHora: z.string(), tipo: z.string(), descricao: z.string(), status: z.string() }),
  mecanico: z.object({ id: z.number().int(), nome: z.string() }), diagnosticos: z.array(diagnosticoSchema),
  orcamento: orcamentoOrdemSchema.nullable(),
})
export type OrdemServico = z.infer<typeof ordemServicoSchema>
export type FiltroOrdemServico = z.infer<typeof filtroOrdemSchema>
export const ordemServicoListaSchema = z.object({
  id: z.number().int(), status: statusOrdemSchema, criadoEm: z.string(),
  veiculo: veiculoOrdemSchema,
  mecanico: z.object({ id: z.number().int(), nome: z.string() }),
})
export const ordensServicoPaginadasSchema = paginadoSchema(ordemServicoListaSchema)
export const diagnosticoFormSchema = z.object({
  descricao: z.string().trim().min(5).max(1000), servicosNecessarios: z.string().trim().min(5).max(1000),
})
export type DiagnosticoForm = z.infer<typeof diagnosticoFormSchema>
export const itemOrcamentoFormSchema = z.object({
  tipo: z.enum(["peca", "servico"]), descricao: z.string().trim().min(2).max(150),
  quantidade: z.coerce.number().int().min(1).max(999), valorUnitario: z.coerce.number().min(0).max(100000),
})
export const orcamentoFormSchema = z.object({
  observacao: z.string().trim().max(500).optional(), itens: z.array(itemOrcamentoFormSchema).min(1).max(30),
})
export type OrcamentoForm = z.infer<typeof orcamentoFormSchema>
