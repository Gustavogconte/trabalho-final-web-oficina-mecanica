import { z } from "zod"
import { paginadoSchema } from "./comum"
import { orcamentoOrdemSchema } from "./ordens-servico"

export const filtroOrcamentoSchema = z.object({
  status: z.enum(["pendente", "aprovado", "rejeitado"]).optional().catch(undefined),
  pagina: z.coerce.number().int().min(1).catch(1),
})
export const orcamentoSchema = orcamentoOrdemSchema.extend({
  ordemServico: z.object({
    id: z.number().int(), status: z.string(),
    veiculo: z.object({ id: z.number().int(), marca: z.string(), modelo: z.string(), placa: z.string() }),
    mecanico: z.object({ id: z.number().int(), nome: z.string() }).optional(),
  }),
})
export type Orcamento = z.infer<typeof orcamentoSchema>
// a lista da API não traz os itens: eles só vêm no detalhe (GET /orcamentos/:id)
export const orcamentoListaSchema = orcamentoSchema.omit({ itens: true })
export const orcamentosPaginadosSchema = paginadoSchema(orcamentoListaSchema)
