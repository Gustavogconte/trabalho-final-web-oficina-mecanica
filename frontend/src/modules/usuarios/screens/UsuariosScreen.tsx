import Link from "next/link"
import { formatarData } from "@/lib/formatadores"
import { filtroUsuariosSchema, ROTULOS_PAPEL_USUARIO } from "@/lib/schemas/usuarios"
import { exigirUsuario } from "@/lib/sessao"
import { Cartao, EstadoVazio, Paginacao } from "@/modules/comum"
import { listarUsuarios } from "../services/usuariosService"

const ABAS = [
  { rotulo: "Todos", papel: undefined },
  { rotulo: "Clientes", papel: "cliente" },
  { rotulo: "Mecânicos", papel: "mecanico" },
  { rotulo: "Administradores", papel: "admin" },
] as const

const CLASSE_BOTAO = "inline-flex rounded-md bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-zinc-700"

/** Administração de usuários: todos os papéis, com a situação de cada conta. */
export default async function UsuariosScreen({ parametros }: { parametros: Record<string, string | string[] | undefined> }) {
  const admin = await exigirUsuario("admin")
  const filtro = filtroUsuariosSchema.parse(parametros)
  const { itens, meta } = await listarUsuarios(filtro.pagina, filtro.papel)

  return <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8 sm:px-6">
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-orange-700">Administração</p>
        <h1 className="mt-1 text-3xl font-bold text-zinc-950">Usuários</h1>
        <p className="mt-2 text-zinc-600">Cadastre mecânicos e administradores, corrija dados e desative contas.</p>
      </div>
      <Link href="/usuarios/novo" className={CLASSE_BOTAO}>Novo usuário</Link>
    </header>

    <nav aria-label="Filtrar por papel" className="flex flex-wrap gap-1 rounded-lg border border-zinc-200 bg-white p-1">
      {ABAS.map((aba) => {
        const ativa = filtro.papel === aba.papel
        return <Link key={aba.rotulo} href={aba.papel ? `/usuarios?papel=${aba.papel}` : "/usuarios"} aria-current={ativa ? "page" : undefined}
          className={`rounded-md px-3 py-1.5 text-sm font-medium ${ativa ? "bg-zinc-900 text-white" : "text-zinc-700 hover:bg-zinc-100"}`}>{aba.rotulo}</Link>
      })}
    </nav>

    {itens.length ? <Cartao>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Usuários do sistema</caption>
          <thead className="border-b border-zinc-200 text-xs uppercase text-zinc-500">
            <tr>
              <th scope="col" className="py-2 pr-3 font-semibold">Nome</th>
              <th scope="col" className="px-3 py-2 font-semibold">E-mail</th>
              <th scope="col" className="px-3 py-2 font-semibold">Papel</th>
              <th scope="col" className="px-3 py-2 font-semibold">Situação</th>
              <th scope="col" className="py-2 pl-3 text-right font-semibold">Cadastro</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {itens.map((usuario) => <tr key={usuario.id} className={usuario.ativo ? undefined : "text-zinc-500"}>
              <th scope="row" className="py-3 pr-3 font-medium">
                <Link href={`/usuarios/${usuario.id}`} className="text-zinc-900 underline-offset-4 hover:underline">{usuario.nome}</Link>
                {usuario.id === admin.id && <span className="ml-2 text-xs font-normal text-zinc-500">(você)</span>}
              </th>
              <td className="px-3 py-3">{usuario.email}</td>
              <td className="px-3 py-3">{ROTULOS_PAPEL_USUARIO[usuario.papel]}</td>
              <td className="px-3 py-3">
                <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${usuario.ativo ? "bg-emerald-100 text-emerald-800" : "bg-zinc-200 text-zinc-700"}`}>{usuario.ativo ? "Ativo" : "Desativado"}</span>
              </td>
              <td className="py-3 pl-3 text-right tabular-nums">{formatarData(usuario.criadoEm)}</td>
            </tr>)}
          </tbody>
        </table>
      </div>
      <Paginacao pagina={filtro.pagina} totalPaginas={meta.totalPaginas} caminho="/usuarios" parametros={parametros} />
    </Cartao> : <EstadoVazio titulo="Nenhum usuário nesta lista" descricao="Troque o filtro ou cadastre um novo usuário." />}

    <p className="text-sm text-zinc-600">Quer ver os veículos e atendimentos de cada cliente? <Link href="/clientes" className="font-semibold text-orange-800 underline underline-offset-4">Abrir clientes</Link></p>
  </div>
}
