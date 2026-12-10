import { z } from "zod"
import { enderecoSchema } from "./endereco"

export const PAPEIS = ["cliente", "mecanico", "admin"] as const

export type Papel = (typeof PAPEIS)[number]

export const papelSchema = z.enum(PAPEIS)

/** Usuário guardado na sessão: o que o front precisa para o menu e as permissões. */
export const usuarioSessaoSchema = z.object({
  id: z.number().int(),
  nome: z.string(),
  email: z.string(),
  papel: papelSchema,
})

export type UsuarioSessao = z.infer<typeof usuarioSessaoSchema>

/** Usuário devolvido pelo cadastro (sem a senha). */
export const usuarioSchema = usuarioSessaoSchema.extend({
  telefone: z.string().nullish(),
  criadoEm: z.string().optional(),
})

export type Usuario = z.infer<typeof usuarioSchema>

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Informe o e-mail")
  .max(150, "O e-mail pode ter no máximo 150 caracteres")
  .pipe(z.email("Informe um e-mail válido"))

/** A mesma regra da API para a senha, no cadastro e no login: de 8 a 72 caracteres. */
export const senhaSchema = z
  .string()
  .min(8, "A senha precisa ter ao menos 8 caracteres")
  .max(72, "A senha pode ter no máximo 72 caracteres")

export const loginSchema = z.object({
  email: emailSchema,
  // campo vazio avisa só "Informe a senha"; o pipe só confere o tamanho depois disso
  senha: z.string().min(1, "Informe a senha").pipe(senhaSchema),
})

export type LoginEntrada = z.infer<typeof loginSchema>

export const cadastroSchema = z
  .object({
    nome: z
      .string()
      .trim()
      .min(3, "O nome precisa ter ao menos 3 caracteres")
      .max(100, "O nome pode ter no máximo 100 caracteres"),
    email: emailSchema,
    telefone: z
      .string()
      .trim()
      .max(20, "O telefone pode ter no máximo 20 caracteres")
      .optional(),
    endereco: enderecoSchema,
    senha: senhaSchema,
    confirmacaoSenha: z.string().min(1, "Confirme a senha"),
  })
  .refine((dados) => dados.senha === dados.confirmacaoSenha, {
    message: "As senhas não conferem",
    path: ["confirmacaoSenha"],
  })

export type CadastroEntrada = z.infer<typeof cadastroSchema>

/** Resposta de POST /auth/login. */
export const loginRespostaSchema = z.object({
  token: z.string().min(1),
  usuario: usuarioSessaoSchema,
})

export type LoginResposta = z.infer<typeof loginRespostaSchema>
