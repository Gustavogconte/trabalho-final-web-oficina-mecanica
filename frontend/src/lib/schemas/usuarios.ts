import { z } from "zod"
import { emailSchema, papelSchema, senhaSchema } from "./auth"
import { enderecoRespostaSchema, enderecoSchema } from "./endereco"
import { paginadoSchema } from "./comum"

export const ROTULOS_PAPEL_USUARIO = { cliente: "Cliente", mecanico: "Mecânico", admin: "Administrador" } as const

/** Usuário como o admin vê (GET /usuarios e /usuarios/:id). */
export const usuarioAdminSchema = z.object({
  id: z.number().int(),
  nome: z.string(),
  email: z.string(),
  telefone: z.string().nullable(),
  papel: papelSchema,
  ativo: z.boolean(),
  endereco: enderecoRespostaSchema.nullish(),
  criadoEm: z.string(),
  atualizadoEm: z.string(),
})
export type UsuarioAdmin = z.infer<typeof usuarioAdminSchema>
export const usuariosPaginadosSchema = paginadoSchema(usuarioAdminSchema)

/** Filtros da lista (vêm da URL): valor inválido é ignorado. */
export const filtroUsuariosSchema = z.object({
  papel: papelSchema.optional().catch(undefined),
  pagina: z.coerce.number().int().min(1).catch(1),
})

const nomeSchema = z.string().trim()
  .min(3, "O nome precisa ter ao menos 3 caracteres")
  .max(100, "O nome pode ter no máximo 100 caracteres")
const telefoneSchema = z.string().trim().max(20, "O telefone pode ter no máximo 20 caracteres")

const confirmacaoSchema = z.string().min(1, "Confirme a senha")
const senhasConferem = {
  check: (dados: { senha: string; confirmacaoSenha: string }) => dados.senha === dados.confirmacaoSenha,
  erro: { message: "As senhas não conferem", path: ["confirmacaoSenha"] },
}

// as mesmas regras do cadastro público, mais o papel escolhido pelo admin.
// O endereço só aparece (e só é exigido) quando o papel é cliente.
export const novoUsuarioSchema = z
  .object({
    nome: nomeSchema,
    email: emailSchema,
    telefone: telefoneSchema,
    papel: z.enum(["cliente", "mecanico", "admin"], "Escolha o papel do usuário"),
    endereco: enderecoSchema.optional(),
    senha: senhaSchema,
    confirmacaoSenha: confirmacaoSchema,
  })
  .refine(senhasConferem.check, senhasConferem.erro)
  .refine((dados) => dados.papel !== "cliente" || dados.endereco, {
    message: "Informe o endereço do cliente",
    path: ["endereco"],
  })
export type NovoUsuarioForm = z.infer<typeof novoUsuarioSchema>

/** Seção "Dados pessoais" da tela do usuário. */
export const dadosUsuarioSchema = z.object({ nome: nomeSchema, email: emailSchema, telefone: telefoneSchema })
export type DadosUsuarioForm = z.infer<typeof dadosUsuarioSchema>

/** Seção "Endereço": vai inteiro para a API. */
export const enderecoUsuarioSchema = z.object({ endereco: enderecoSchema })
export type EnderecoUsuarioForm = z.infer<typeof enderecoUsuarioSchema>

/** Seção "Senha": o admin define uma senha nova para quem esqueceu a sua. */
export const novaSenhaSchema = z
  .object({ senha: senhaSchema, confirmacaoSenha: confirmacaoSchema })
  .refine(senhasConferem.check, senhasConferem.erro)
export type NovaSenhaForm = z.infer<typeof novaSenhaSchema>
