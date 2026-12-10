import Link from "next/link"
import { SessaoAtivaProps } from "../types/auth"
import MolduraAuth from "./MolduraAuth"
import SairDaContaForm from "./SairDaContaForm"

/**
 * Aparece em /login e /cadastro para quem já está logado:
 * em vez de mostrar o formulário, pergunta se a pessoa quer mesmo sair da conta.
 */
export default function SessaoAtiva({ nome }: SessaoAtivaProps) {
  return (
    <MolduraAuth
      titulo="Você já está conectado"
      descricao={`Você entrou como ${nome}. Você realmente quer sair da conta?`}
      rodape="Para entrar com outra conta, saia desta primeiro."
    >
      <div className="grid gap-3">
        <SairDaContaForm />
        <Link
          href="/painel"
          className="w-full rounded-md border border-zinc-300 px-4 py-2.5 text-center text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-800"
        >
          Não, voltar ao painel
        </Link>
      </div>
    </MolduraAuth>
  )
}
