import { z } from "zod"
import { emailSchema, papelSchema, senhaSchema } from "./auth"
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
  criadoEm: z.string(),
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

// as mesmas regras do cadastro público, mais o papel escolhido pelo admin
export const novoUsuarioSchema = z
  .object({
    nome: nomeSchema,
    email: emailSchema,
    telefone: telefoneSchema,
    papel: z.enum(["cliente", "mecanico", "admin"], "Escolha o papel do usuário"),
    senha: senhaSchema,
    confirmacaoSenha: z.string().min(1, "Confirme a senha"),
  })
  .refine((dados) => dados.senha === dados.confirmacaoSenha, {
    message: "As senhas não conferem",
    path: ["confirmacaoSenha"],
  })
export type NovoUsuarioForm = z.infer<typeof novoUsuarioSchema>

export const edicaoUsuarioSchema = z.object({ nome: nomeSchema, telefone: telefoneSchema })
export type EdicaoUsuarioForm = z.infer<typeof edicaoUsuarioSchema>
