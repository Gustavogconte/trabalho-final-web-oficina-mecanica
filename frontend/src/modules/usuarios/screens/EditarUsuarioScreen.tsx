import Link from "next/link"
import { notFound } from "next/navigation"
import { formatarData } from "@/lib/formatadores"
import { ROTULOS_PAPEL_USUARIO } from "@/lib/schemas/usuarios"
import { exigirUsuario } from "@/lib/sessao"
import { Alerta, Cartao } from "@/modules/comum"
import BotaoStatusUsuario from "../components/BotaoStatusUsuario"
import FormularioEditarUsuario from "../components/FormularioEditarUsuario"
import { buscarUsuario } from "../services/usuariosService"

const AVISOS: Record<string, string> = {
  criado: "Usuário cadastrado. Ele já pode entrar com o e-mail e a senha inicial.",
  atualizado: "Dados atualizados.",
  desativado: "Conta desativada.",
  ativado: "Conta reativada.",
}

export default async function EditarUsuarioScreen({ id, aviso }: { id: number; aviso?: string }) {
  const admin = await exigirUsuario("admin")
  const usuario = await buscarUsuario(id)
  if (!usuario) notFound()
  const propriaConta = usuario.id === admin.id

  return <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8 sm:px-6">
    <Link href="/usuarios" className="text-sm font-medium text-zinc-600 hover:text-zinc-900">&larr; Usuários</Link>
    {aviso && AVISOS[aviso] && <Alerta tipo="sucesso">{AVISOS[aviso]}</Alerta>}
    <header>
      <p className="text-sm font-semibold uppercase tracking-wide text-orange-700">{ROTULOS_PAPEL_USUARIO[usuario.papel]}</p>
      <h1 className="mt-1 text-3xl font-bold text-zinc-950">{usuario.nome}</h1>
      <p className="mt-2 text-zinc-600">{usuario.email} · cadastrado em {formatarData(usuario.criadoEm)} · {usuario.ativo ? "conta ativa" : "conta desativada"}</p>
    </header>
    <Cartao titulo="Dados"><FormularioEditarUsuario id={usuario.id} valores={{ nome: usuario.nome, telefone: usuario.telefone ?? "" }} /></Cartao>
    <Cartao titulo="Acesso ao sistema" descricao={propriaConta ? "Esta é a sua conta: você não pode desativá-la." : usuario.ativo ? "Desative a conta de quem saiu da oficina. O histórico de atendimentos continua guardado." : "Esta conta está desativada e não consegue entrar."}>
      {!propriaConta && <BotaoStatusUsuario id={usuario.id} ativo={usuario.ativo} nome={usuario.nome} />}
    </Cartao>
  </div>
}
