import Link from "next/link"
import { notFound } from "next/navigation"
import { formatarEndereco } from "@/lib/schemas/endereco"
import { formatarData } from "@/lib/formatadores"
import { ROTULOS_PAPEL_USUARIO } from "@/lib/schemas/usuarios"
import { exigirUsuario } from "@/lib/sessao"
import { Alerta, Cartao } from "@/modules/comum"
import BotaoStatusUsuario from "../components/BotaoStatusUsuario"
import FormularioDadosUsuario from "../components/FormularioDadosUsuario"
import FormularioEnderecoUsuario from "../components/FormularioEnderecoUsuario"
import FormularioSenhaUsuario from "../components/FormularioSenhaUsuario"
import SecaoEditavel from "../components/SecaoEditavel"
import { buscarUsuario } from "../services/usuariosService"

const AVISOS: Record<string, string> = {
  criado: "Usuário cadastrado. Ele já pode entrar com o e-mail e a senha inicial.",
  atualizado: "Dados atualizados.",
  endereco: "Endereço atualizado.",
  senha: "Senha redefinida. Passe a nova senha para a pessoa; a antiga não funciona mais.",
  desativado: "Conta desativada.",
  ativado: "Conta reativada.",
}

function Item({ rotulo, valor }: { rotulo: string; valor: string | null }) {
  return <div>
    <dt className="text-sm text-zinc-500">{rotulo}</dt>
    <dd className="mt-0.5 font-medium text-zinc-900">{valor || <span className="font-normal text-zinc-400">Não informado</span>}</dd>
  </div>
}

export default async function EditarUsuarioScreen({ id, aviso }: { id: number; aviso?: string }) {
  const admin = await exigirUsuario("admin")
  const usuario = await buscarUsuario(id)
  if (!usuario) notFound()
  const propriaConta = usuario.id === admin.id
  const endereco = formatarEndereco(usuario.endereco)
  // depois de salvar, atualizadoEm muda: as seções remontam fechadas e com os dados novos
  const versao = usuario.atualizadoEm

  return <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8 sm:px-6">
    <Link href="/usuarios" className="text-sm font-medium text-zinc-600 hover:text-zinc-900">&larr; Usuários</Link>
    {aviso && AVISOS[aviso] && <Alerta tipo="sucesso">{AVISOS[aviso]}</Alerta>}
    <header>
      <p className="text-sm font-semibold uppercase tracking-wide text-orange-700">{ROTULOS_PAPEL_USUARIO[usuario.papel]}</p>
      <h1 className="mt-1 text-3xl font-bold text-zinc-950">{usuario.nome}</h1>
      <p className="mt-2 text-zinc-600">Cadastrado em {formatarData(usuario.criadoEm)} · {usuario.ativo ? "conta ativa" : "conta desativada"}</p>
    </header>

    <SecaoEditavel
      key={`dados-${versao}`}
      titulo="Dados pessoais"
      resumo={<dl className="grid gap-4 sm:grid-cols-2">
        <Item rotulo="Nome" valor={usuario.nome} />
        <Item rotulo="Telefone" valor={usuario.telefone} />
        <Item rotulo="E-mail (login)" valor={usuario.email} />
      </dl>}
      formulario={<FormularioDadosUsuario id={usuario.id} valores={{ nome: usuario.nome, email: usuario.email, telefone: usuario.telefone ?? "" }} />}
    />

    <SecaoEditavel
      key={`endereco-${versao}`}
      titulo="Endereço"
      rotuloEditar={endereco ? "Editar" : "Adicionar"}
      descricao={usuario.papel === "cliente" ? undefined : "Opcional para mecânico e administrador."}
      resumo={<p className={endereco ? "font-medium text-zinc-900" : "text-zinc-400"}>{endereco ?? "Nenhum endereço cadastrado."}</p>}
      formulario={<FormularioEnderecoUsuario id={usuario.id} atual={usuario.endereco} />}
    />

    <SecaoEditavel
      key={`senha-${versao}`}
      titulo="Senha"
      rotuloEditar="Redefinir senha"
      descricao="Para quem esqueceu a senha: defina uma nova e passe para a pessoa."
      resumo={<p className="text-sm text-zinc-600">A senha atual não é exibida: ela fica guardada só como hash.</p>}
      formulario={<FormularioSenhaUsuario id={usuario.id} />}
    />

    <Cartao titulo="Acesso ao sistema" descricao={propriaConta ? "Esta é a sua conta: você não pode desativá-la." : usuario.ativo ? "Desative a conta de quem saiu da oficina. O histórico de atendimentos continua guardado." : "Esta conta está desativada e não consegue entrar."}>
      {!propriaConta && <BotaoStatusUsuario id={usuario.id} ativo={usuario.ativo} nome={usuario.nome} />}
    </Cartao>
  </div>
}
