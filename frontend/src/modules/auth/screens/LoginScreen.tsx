import Link from "next/link"
import LoginForm from "../components/LoginForm"
import { obterUsuarioLogado } from "@/lib/sessao"
import MolduraAuth from "../components/MolduraAuth"
import SessaoAtiva from "../components/SessaoAtiva"
import { LoginScreenProps } from "../types/auth"

export default async function LoginScreen({ destino }: LoginScreenProps) {
  // já logado: pergunta se quer sair, em vez de mostrar o formulário de novo
  // se a API estiver fora do ar, mostra o formulário normalmente
  const usuario = await obterUsuarioLogado().catch(() => null)
  if (usuario) {
    return <SessaoAtiva nome={usuario.nome} />
  }

  return (
    <MolduraAuth
      titulo="Entrar"
      descricao="Acesse sua conta para acompanhar veículos, agendamentos, ordens de serviço e orçamentos."
      rodape={
        <>
          Ainda não tem conta?{" "}
          <Link
            href="/cadastro"
            className="font-semibold text-zinc-900 underline underline-offset-4 dark:text-zinc-100"
          >
            Cadastre-se
          </Link>
        </>
      }
    >
      <LoginForm destino={destino} />
    </MolduraAuth>
  )
}
