import { notFound } from "next/navigation"
import { exigirUsuario } from "@/lib/sessao"
import { BadgeStatus, Cartao } from "@/modules/comum"
import { formatarDataHora, formatarMoeda } from "@/lib/formatadores"
import { buscarOrdemServico, ListaDiagnosticos } from "@/modules/ordens-servico"
import { buscarOrcamento } from "../services/orcamentosService"
import BotoesResposta from "./BotoesResposta"

export default async function OrcamentoDetalheScreen({ id }: { id: number }) {
  const usuario = await exigirUsuario("cliente", "mecanico", "admin")
  const orcamento = await buscarOrcamento(id)
  if (!orcamento) notFound()
  // os diagnósticos (com as fotos) ficam na OS: quem vê o orçamento também pode ver a OS dele
  const ordem = await buscarOrdemServico(orcamento.ordemServico.id)
  const doDono = usuario.papel === "cliente"
  return <div className="mx-auto w-full max-w-3xl space-y-5 px-4 py-8 sm:px-6">
    <header><p className="text-sm font-semibold uppercase tracking-wide text-orange-700">Orçamento #{orcamento.id}</p><h1 className="mt-1 text-3xl font-bold text-zinc-950">Detalhes do orçamento</h1></header>
    {ordem && <Cartao titulo="O que o mecânico constatou" descricao="Diagnósticos e fotos que justificam este orçamento.">
      <ListaDiagnosticos ordemId={ordem.id} diagnosticos={ordem.diagnosticos} />
    </Cartao>}
    <Cartao titulo={`${orcamento.ordemServico.veiculo.marca} ${orcamento.ordemServico.veiculo.modelo}`} descricao={`Ordem de serviço #${orcamento.ordemServico.id}`}>
      <div className="flex flex-wrap items-center justify-between gap-3"><BadgeStatus status={orcamento.status} /><strong className="text-xl">{formatarMoeda(orcamento.valorTotal)}</strong></div>
      {orcamento.observacao && <p className="mt-4 text-sm text-zinc-700">{orcamento.observacao}</p>}
      <ul className="mt-4 divide-y divide-zinc-200">{orcamento.itens.map((item) => <li key={item.id} className="flex justify-between gap-4 py-3 text-sm"><span>{item.quantidade} × {item.descricao} <span className="text-zinc-500">({item.tipo})</span><span className="block text-zinc-500">Unitário: {formatarMoeda(item.valorUnitario)}</span></span><strong>{formatarMoeda(item.subtotal)}</strong></li>)}</ul>
      {orcamento.respondidoEm && <p className="mt-3 text-sm text-zinc-600">Respondido em {formatarDataHora(orcamento.respondidoEm)}</p>}
      {doDono && orcamento.status === "pendente" && orcamento.ordemServico.status === "aguardando_aprovacao" && <div className="mt-5 border-t border-zinc-200 pt-4"><p className="mb-3 text-sm text-zinc-700">Revise os itens e escolha aprovar ou rejeitar. A rejeição cancela o atendimento.</p><BotoesResposta id={id} /></div>}
    </Cartao>
  </div>
}
