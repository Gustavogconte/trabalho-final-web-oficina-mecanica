import Link from "next/link"
import CadastroForm from "../components/CadastroForm"
import MolduraAuth from "../components/MolduraAuth"

export default function CadastroScreen() {
  return (
    <MolduraAuth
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
