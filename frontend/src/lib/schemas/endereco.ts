import { z } from "zod"

export const UFS = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA",
  "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO",
] as const

/** As mesmas regras do EnderecoDto da API. O CEP sai só com os 8 dígitos. */
export const enderecoSchema = z.object({
  cep: z
    .string()
    .trim()
    .regex(/^\d{5}-?\d{3}$/, "Informe o CEP com 8 dígitos, como 85902-000")
    .transform((cep) => cep.replace("-", "")),
  logradouro: z
    .string()
    .trim()
    .min(3, "Informe a rua ou avenida")
    .max(150, "O logradouro pode ter no máximo 150 caracteres"),
  numero: z
    .string()
    .trim()
    .min(1, "Informe o número (ou S/N)")
    .max(10, "O número pode ter no máximo 10 caracteres"),
  complemento: z.string().trim().max(60, "O complemento pode ter no máximo 60 caracteres"),
  bairro: z
    .string()
    .trim()
    .min(2, "Informe o bairro")
    .max(80, "O bairro pode ter no máximo 80 caracteres"),
  cidade: z
    .string()
    .trim()
    .min(2, "Informe a cidade")
    .max(80, "A cidade pode ter no máximo 80 caracteres"),
  uf: z.enum(UFS, "Escolha o estado"),
})

export type EnderecoForm = z.infer<typeof enderecoSchema>

/** Valores iniciais dos campos de endereço (a UF começa sem escolha). */
export const ENDERECO_VAZIO: Omit<EnderecoForm, "uf"> = {
  cep: "",
  logradouro: "",
  numero: "",
  complemento: "",
  bairro: "",
  cidade: "",
}

/** Endereço como a API devolve: mecânico e admin podem não ter. */
export const enderecoRespostaSchema = z.object({
  cep: z.string().nullable(),
  logradouro: z.string().nullable(),
  numero: z.string().nullable(),
  complemento: z.string().nullable(),
  bairro: z.string().nullable(),
  cidade: z.string().nullable(),
  uf: z.string().nullable(),
})

export type EnderecoResposta = z.infer<typeof enderecoRespostaSchema>

/** "Rua X, 120, Apto 3 - Centro, Toledo/PR - CEP 85902-000", ou null sem endereço. */
export function formatarEndereco(endereco: EnderecoResposta | null | undefined) {
  if (!endereco?.logradouro) return null
  const cep = endereco.cep ? ` - CEP ${endereco.cep.slice(0, 5)}-${endereco.cep.slice(5)}` : ""
  const rua = [endereco.logradouro, endereco.numero, endereco.complemento].filter(Boolean).join(", ")
  return `${rua} - ${endereco.bairro}, ${endereco.cidade}/${endereco.uf}${cep}`
}
