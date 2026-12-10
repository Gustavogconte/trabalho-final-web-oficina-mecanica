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
  // das fotos a API manda só o id; a imagem sai pela rota /ordens-servico/:id/fotos/:fotoId
  fotos: z.array(z.object({ id: z.number().int() })),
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
// mensagens em português e com os mesmos limites dos DTOs da API
export const diagnosticoFormSchema = z.object({
  descricao: z.string().trim()
    .min(5, "Descreva o que foi constatado com ao menos 5 caracteres")
    .max(1000, "A descrição pode ter no máximo 1000 caracteres"),
  servicosNecessarios: z.string().trim()
    .min(5, "Informe os serviços necessários com ao menos 5 caracteres")
    .max(1000, "Os serviços necessários podem ter no máximo 1000 caracteres"),
})
export type DiagnosticoForm = z.infer<typeof diagnosticoFormSchema>
// fotos do diagnóstico: os mesmos limites da API (até 3, JPG/PNG/WEBP, até 2 MB cada)
export const MAXIMO_FOTOS = 3
export const TIPOS_FOTO = ["image/jpeg", "image/png", "image/webp"]
export const fotosDiagnosticoSchema = z
  .array(
    z.file("Selecione um arquivo de imagem")
      .mime(TIPOS_FOTO, "Envie fotos JPG, PNG ou WEBP")
      .max(2 * 1024 * 1024, "Cada foto pode ter no máximo 2 MB"),
  )
  .max(MAXIMO_FOTOS, "Envie no máximo 3 fotos")
// campo numérico vazio chega como NaN: o error do coerce vira "Informe ..."
export const itemOrcamentoFormSchema = z.object({
  tipo: z.enum(["peca", "servico"], "Escolha se o item é peça ou serviço"),
  descricao: z.string().trim()
    .min(2, "A descrição do item deve ter de 2 a 150 caracteres")
    .max(150, "A descrição do item deve ter de 2 a 150 caracteres"),
  quantidade: z.coerce.number({ error: "Informe a quantidade" })
    .int("A quantidade deve ser um número inteiro")
    .min(1, "A quantidade deve ser de 1 a 999")
    .max(999, "A quantidade deve ser de 1 a 999"),
  valorUnitario: z.coerce.number({ error: "Informe o valor unitário" })
    .min(0, "O valor unitário não pode ser negativo")
    .max(100000, "O valor unitário pode ser no máximo R$ 100.000,00")
    // a API aceita até 2 casas decimais (centavos)
    .refine((valor) => Math.abs(valor * 100 - Math.round(valor * 100)) < 1e-9, "Use no máximo 2 casas decimais (centavos)"),
})
export const orcamentoFormSchema = z.object({
  observacao: z.string().trim().max(500, "A observação pode ter no máximo 500 caracteres").optional(),
  itens: z.array(itemOrcamentoFormSchema)
    .min(1, "Adicione ao menos um item ao orçamento")
    .max(30, "O orçamento pode ter no máximo 30 itens"),
})
export type OrcamentoForm = z.infer<typeof orcamentoFormSchema>
