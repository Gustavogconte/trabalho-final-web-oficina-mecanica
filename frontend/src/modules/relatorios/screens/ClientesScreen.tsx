import { formatarData } from "@/lib/formatadores"
import { filtroClientesSchema } from "@/lib/schemas/relatorios"
import { exigirUsuario } from "@/lib/sessao"
import { Cartao, EstadoVazio, Paginacao } from "@/modules/comum"
import { listarClientes } from "../services/relatoriosService"

/** Lista de clientes para o admin, com quantos veículos e atendimentos cada um tem. */
export default async function ClientesScreen({ parametros }: { parametros: Record<string, string | string[] | undefined> }) {
  await exigirUsuario("admin")
  const filtro = filtroClientesSchema.parse(parametros)
  const { itens, meta } = await listarClientes(filtro.pagina)

  return <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8 sm:px-6">
    <header>
      <p className="text-sm font-semibold uppercase tracking-wide text-orange-700">Administração</p>
      <h1 className="mt-1 text-3xl font-bold text-zinc-950">Clientes</h1>
      <p className="mt-2 text-zinc-600">{meta.total} {meta.total === 1 ? "cliente cadastrado" : "clientes cadastrados"} na oficina.</p>
    </header>
    {itens.length ? <Cartao>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Clientes da oficina</caption>
          <thead className="border-b border-zinc-200 text-xs uppercase text-zinc-500">
            <tr>
              <th scope="col" className="py-2 pr-3 font-semibold">Cliente</th>
              <th scope="col" className="px-3 py-2 font-semibold">Contato</th>
              <th scope="col" className="px-3 py-2 text-right font-semibold">Veículos</th>
              <th scope="col" className="px-3 py-2 text-right font-semibold">Atendimentos</th>
              <th scope="col" className="py-2 pl-3 text-right font-semibold">Cliente desde</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {itens.map((cliente) => <tr key={cliente.id}>
              <th scope="row" className="py-3 pr-3 font-medium text-zinc-900">{cliente.nome}</th>
              <td className="px-3 py-3 text-zinc-700">
                <a href={`mailto:${cliente.email}`} className="block underline-offset-4 hover:underline">{cliente.email}</a>
                {cliente.telefone ? <span className="block text-zinc-500">{cliente.telefone}</span> : null}
              </td>
              <td className="px-3 py-3 text-right tabular-nums">{cliente.veiculos}</td>
              <td className="px-3 py-3 text-right tabular-nums">{cliente.atendimentos}</td>
              <td className="py-3 pl-3 text-right tabular-nums text-zinc-700">{formatarData(cliente.criadoEm)}</td>
            </tr>)}
          </tbody>
        </table>
      </div>
      <Paginacao pagina={filtro.pagina} totalPaginas={meta.totalPaginas} caminho="/clientes" parametros={parametros} />
    </Cartao> : <EstadoVazio titulo="Nenhum cliente nesta página" descricao="Os clientes aparecem aqui assim que se cadastram pelo site." />}
  </div>
}
