import { z } from "zod"
import { paginadoSchema } from "./comum"

/** A API aceita do ano 1950 até o ano que vem. */
export const ANO_MINIMO = 1950
export const ANO_MAXIMO = new Date().getFullYear() + 1

// ---------- Formulário de cadastro e edição ----------

// no formulário tudo é texto; o ano vira número só na hora de mandar para a API
export const veiculoFormSchema = z.object({
  marca: z
    .string()
    .trim()
    .min(2, "A marca deve ter de 2 a 50 caracteres")
    .max(50, "A marca deve ter de 2 a 50 caracteres"),
  modelo: z
    .string()
    .trim()
    .min(2, "O modelo deve ter de 2 a 80 caracteres")
    .max(80, "O modelo deve ter de 2 a 80 caracteres"),
  // aceita minúsculas e hífen, porque a API grava a placa em maiúsculas e sem hífen
  placa: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{3}-?[0-9][A-Za-z0-9][0-9]{2}$/, "Use o formato ABC1234 ou ABC1D23"),
  anoFabricacao: z
    .string()
    .trim()
    .regex(/^\d{4}$/, "Informe o ano com 4 dígitos")
    .refine(
      (ano) => Number(ano) >= ANO_MINIMO && Number(ano) <= ANO_MAXIMO,
      `O ano deve ser de ${ANO_MINIMO} até ${ANO_MAXIMO}`
    ),
})

export type VeiculoForm = z.infer<typeof veiculoFormSchema>

export const idVeiculoSchema = z.number().int().positive()

// ---------- Filtros da lista (vêm da URL) ----------

// valor estranho na URL vira o padrão em vez de quebrar a página
export const paginaSchema = z.coerce.number().int().min(1).catch(1)

export const filtrosVeiculosSchema = z.object({
  busca: z.string().trim().max(80).optional().catch(undefined),
  pagina: paginaSchema,
})

export type FiltrosVeiculos = z.infer<typeof filtrosVeiculosSchema>

// ---------- Respostas da API ----------

export const veiculoSchema = z.object({
  id: z.number().int(),
  marca: z.string(),
  modelo: z.string(),
  placa: z.string(),
  anoFabricacao: z.number().int(),
  clienteId: z.number().int(),
  // a lista e o detalhe trazem o dono; o cadastro não
  cliente: z.object({ id: z.number().int(), nome: z.string() }).optional(),
})

export type Veiculo = z.infer<typeof veiculoSchema>

export const veiculosPaginadosSchema = paginadoSchema(veiculoSchema)

const itemOrcamentoSchema = z.object({
  id: z.number().int(),
  tipo: z.enum(["peca", "servico"]),
  descricao: z.string(),
  quantidade: z.number().int(),
  valorUnitario: z.number(),
  subtotal: z.number(),
})

const orcamentoSchema = z.object({
  id: z.number().int(),
  status: z.string(),
  valorTotal: z.number(),
  observacao: z.string().nullable(),
  respondidoEm: z.string().nullable(),
  itens: z.array(itemOrcamentoSchema),
})

const diagnosticoSchema = z.object({
  id: z.number().int(),
  descricao: z.string(),
  servicosNecessarios: z.string(),
  criadoEm: z.string(),
})

/** Uma OS do histórico, com tudo o que aconteceu nela. */
export const ordemHistoricoSchema = z.object({
  id: z.number().int(),
  status: z.string(),
  criadoEm: z.string(),
  concluidaEm: z.string().nullable(),
  agendamento: z.object({
    dataHora: z.string(),
    tipo: z.string(),
    descricao: z.string(),
  }),
  mecanico: z.object({ id: z.number().int(), nome: z.string() }),
  diagnosticos: z.array(diagnosticoSchema),
  // a OS pode ainda não ter orçamento
  orcamento: orcamentoSchema.nullable(),
})

export type OrdemHistorico = z.infer<typeof ordemHistoricoSchema>

export const historicoSchema = paginadoSchema(ordemHistoricoSchema)
