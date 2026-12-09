import Link from "next/link"
import { exigirUsuario } from "@/lib/sessao"
import { BadgeStatus, Cartao, EstadoVazio, Paginacao } from "@/modules/comum"
import { formatarMoeda } from "@/lib/formatadores"
import { filtroOrcamentoSchema } from "@/lib/schemas/orcamentos"
import { listarOrcamentos } from "../services/orcamentosService"

export default async function ListaOrcamentosScreen({ parametros }: { parametros: Record<string, string | string[] | undefined> }) {
  await exigirUsuario("cliente", "mecanico", "admin")
  const filtro = filtroOrcamentoSchema.parse(parametros)
  const { itens, meta } = await listarOrcamentos(filtro.pagina, filtro.status)
  return <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
    <header className="mb-6"><p className="text-sm font-semibold uppercase tracking-wide text-orange-700">Oficina</p><h1 className="mt-1 text-3xl font-bold text-zinc-950">Orçamentos</h1><p className="mt-2 text-zinc-600">Consulte valores e decisões dos atendimentos.</p></header>
    {itens.length ? <><ul className="grid gap-3 md:grid-cols-2">{itens.map((item) => <li key={item.id}><Cartao titulo={`Orçamento #${item.id}`} descricao={`${item.ordemServico.veiculo.marca} ${item.ordemServico.veiculo.modelo} · ${item.ordemServico.veiculo.placa}`}><div className="flex items-center justify-between gap-3"><BadgeStatus status={item.status} /><strong>{formatarMoeda(item.valorTotal)}</strong></div><p className="mt-2 text-sm text-zinc-600">OS #{item.ordemServico.id}</p><Link href={`/orcamentos/${item.id}`} className="mt-4 inline-flex font-semibold text-orange-800 underline underline-offset-4">Ver orçamento<span className="sr-only"> {item.id}</span></Link></Cartao></li>)}</ul><Paginacao pagina={filtro.pagina} totalPaginas={meta.totalPaginas} caminho="/orcamentos" parametros={parametros} /></> : <EstadoVazio titulo="Nenhum orçamento encontrado" descricao="Quando um mecânico elaborar um orçamento, ele aparecerá aqui." />}
  </div>
}
