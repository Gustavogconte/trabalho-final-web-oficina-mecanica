import Link from "next/link"
import { exigirUsuario } from "@/lib/sessao"
import { BadgeStatus, Cartao, EstadoVazio, Paginacao } from "@/modules/comum"
import { formatarDataHora, formatarPlaca } from "@/lib/formatadores"
import { filtroOrdemSchema } from "@/lib/schemas/ordens-servico"
import { listarOrdensServico } from "../services/ordensServicoService"

const STATUS = ["aberta", "em_diagnostico", "aguardando_aprovacao", "aprovada", "em_execucao", "concluida", "cancelada"] as const

export default async function OrdensServicoScreen({ parametros }: { parametros: Record<string, string | string[] | undefined> }) {
  const usuario = await exigirUsuario("cliente", "mecanico", "admin")
  const filtro = filtroOrdemSchema.parse(parametros)
  const { itens, meta } = await listarOrdensServico(filtro)
  return <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
    <header className="mb-6"><p className="text-sm font-semibold uppercase tracking-wide text-orange-700">Oficina</p><h1 className="mt-1 text-3xl font-bold text-zinc-950">Ordens de serviço</h1><p className="mt-2 text-zinc-600">Acompanhe diagnósticos, orçamentos e etapas dos reparos.</p></header>
    <form className="mb-5 flex flex-wrap items-end gap-3 rounded-2xl border border-zinc-200 bg-white p-4">
      <label className="grid gap-1 text-sm font-medium" htmlFor="status">Filtrar por status
        <select id="status" name="status" defaultValue={filtro.status ?? ""} className="rounded-lg border border-zinc-300 px-3 py-2">
          <option value="">Todos</option>{STATUS.map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}
        </select>
      </label>
      <button className="rounded-lg bg-zinc-900 px-4 py-2 font-semibold text-white">Aplicar filtro</button>
    </form>
    {itens.length ? <>
      <ul className="grid gap-3 md:grid-cols-2">{itens.map((ordem) => <li key={ordem.id}>
        <Cartao titulo={`OS #${ordem.id}`} descricao={`${ordem.veiculo.marca} ${ordem.veiculo.modelo} · ${formatarPlaca(ordem.veiculo.placa)}`}>
          <div className="flex flex-wrap items-center justify-between gap-3"><BadgeStatus status={ordem.status} /><span className="text-sm text-zinc-600">{formatarDataHora(ordem.criadoEm)}</span></div>
          {usuario.papel !== "cliente" && <p className="mt-2 text-sm text-zinc-600">Cliente: {ordem.veiculo.cliente.nome}</p>}
          <p className="mt-1 text-sm text-zinc-600">Mecânico: {ordem.mecanico.nome}</p>
          <Link className="mt-4 inline-flex font-semibold text-orange-800 underline underline-offset-4" href={`/ordens-servico/${ordem.id}`}>Ver detalhes<span className="sr-only"> da OS {ordem.id}</span></Link>
        </Cartao>
      </li>)}</ul>
      <Paginacao pagina={filtro.pagina} totalPaginas={meta.totalPaginas} caminho="/ordens-servico" parametros={parametros} />
    </> : <EstadoVazio titulo="Nenhuma ordem de serviço encontrada" descricao={filtro.status ? "Tente outro status ou remova o filtro." : `Não há ordens de serviço para ${usuario.nome} neste momento.`} />}
  </div>
}
