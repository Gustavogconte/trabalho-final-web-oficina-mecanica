import Link from "next/link"
import CadastroForm from "../components/CadastroForm"
import { obterUsuarioLogado } from "@/lib/sessao"
import MolduraAuth from "../components/MolduraAuth"
import SessaoAtiva from "../components/SessaoAtiva"

export default async function CadastroScreen() {
  // já logado: pergunta se quer sair, em vez de mostrar o formulário de novo
  // se a API estiver fora do ar, mostra o formulário normalmente
  const usuario = await obterUsuarioLogado().catch(() => null)
  if (usuario) {
    return <SessaoAtiva nome={usuario.nome} />
  }

  return (
    <MolduraAuth
      larga
      titulo="Criar conta"
      descricao="Cadastre-se como cliente para registrar seus veículos e solicitar agendamentos."
      rodape={
        <>
          Já tem conta?{" "}
          <Link
            href="/login"
            className="font-semibold text-zinc-900 underline underline-offset-4 dark:text-zinc-100"
          >
            Entrar
          </Link>
        </>
      }
    >
      <CadastroForm />
    </MolduraAuth>
  )
}
