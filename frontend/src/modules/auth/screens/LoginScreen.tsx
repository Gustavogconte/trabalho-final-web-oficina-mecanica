import Link from "next/link"
import LoginForm from "../components/LoginForm"
import MolduraAuth from "../components/MolduraAuth"
import { LoginScreenProps } from "../types/auth"

export default function LoginScreen({ destino }: LoginScreenProps) {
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
