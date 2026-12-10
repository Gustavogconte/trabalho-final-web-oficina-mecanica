import Link from "next/link"
import { exigirUsuario } from "@/lib/sessao"
import { Cartao } from "@/modules/comum"
import FormularioNovoUsuario from "../components/FormularioNovoUsuario"

export default async function NovoUsuarioScreen() {
  await exigirUsuario("admin")
  return <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8 sm:px-6">
    <Link href="/usuarios" className="text-sm font-medium text-zinc-600 hover:text-zinc-900">&larr; Usuários</Link>
    <header>
      <h1 className="text-3xl font-bold text-zinc-950">Novo usuário</h1>
      <p className="mt-2 text-zinc-600">Mecânicos e administradores só entram por aqui. Clientes também podem se cadastrar pelo site.</p>
    </header>
    <Cartao><FormularioNovoUsuario /></Cartao>
  </div>
}
