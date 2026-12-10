import { notFound } from "next/navigation"
import { exigirUsuario } from "@/lib/sessao"
import { BadgeStatus, Cartao } from "@/modules/comum"
import { formatarData, formatarDataHora, formatarMoeda, formatarPlaca } from "@/lib/formatadores"
import { buscarOrdemServico } from "../services/ordensServicoService"
import BotoesStatus from "../components/BotoesStatus"
import FormularioDiagnostico from "../components/FormularioDiagnostico"
import FormularioOrcamento from "../components/FormularioOrcamento"

export default async function OrdemServicoScreen({ id }: { id: number }) {
  const usuario = await exigirUsuario("cliente", "mecanico", "admin")
  const ordem = await buscarOrdemServico(id)
  if (!ordem) notFound()
  const mecanico = usuario.papel === "mecanico" && ordem.mecanico.id === usuario.id
  const destinos: Array<"em_diagnostico" | "em_execucao" | "concluida" | "cancelada"> = []
  if (mecanico && ordem.status === "aberta") destinos.push("em_diagnostico", "cancelada")
  if (mecanico && ordem.status === "aprovada" && ordem.orcamento?.status === "aprovado") destinos.push("em_execucao")
  if (mecanico && ordem.status === "em_execucao") destinos.push("concluida")
  if (usuario.papel === "admin" && ["aberta", "em_diagnostico", "aguardando_aprovacao", "aprovada", "em_execucao"].includes(ordem.status)) destinos.push("cancelada")
  const valorItens = ordem.orcamento?.valorTotal
  return <div className="mx-auto w-full max-w-4xl space-y-5 px-4 py-8 sm:px-6">
    <header><p className="text-sm font-semibold uppercase tracking-wide text-orange-700">Atendimento #{ordem.id}</p><h1 className="mt-1 text-3xl font-bold text-zinc-950">Ordem de serviço</h1><div className="mt-3"><BadgeStatus status={ordem.status} /></div></header>
    <Cartao titulo="Veículo e agendamento" descricao={`${ordem.veiculo.marca} ${ordem.veiculo.modelo} · ${formatarPlaca(ordem.veiculo.placa)} · ${ordem.veiculo.anoFabricacao}`}>
      <p className="text-sm text-zinc-700">Serviço: {ordem.agendamento.tipo}</p><p className="mt-1 text-sm text-zinc-700">Solicitação: {ordem.agendamento.descricao}</p>
      <p className="mt-1 text-sm text-zinc-700">Agendado para {formatarDataHora(ordem.agendamento.dataHora)}</p>{usuario.papel !== "cliente" && <p className="mt-1 text-sm text-zinc-700">Cliente: {ordem.veiculo.cliente.nome}</p>}<p className="mt-1 text-sm text-zinc-700">Responsável: {ordem.mecanico.nome}</p>
      <p className="mt-1 text-sm text-zinc-700">Aberta em {formatarData(ordem.criadoEm)}{ordem.concluidaEm ? ` · concluída em ${formatarData(ordem.concluidaEm)}` : ""}</p>
    </Cartao>
    <Cartao titulo="Diagnósticos">
      {ordem.diagnosticos.length ? <ul className="space-y-3">{ordem.diagnosticos.map((d) => <li key={d.id} className="rounded-xl bg-zinc-50 p-4"><p className="font-medium">{d.descricao}</p><p className="mt-1 text-sm text-zinc-700">Serviços necessários: {d.servicosNecessarios}</p><p className="mt-2 text-xs text-zinc-500">{formatarDataHora(d.criadoEm)}</p></li>)}</ul> : <p className="text-sm text-zinc-600">Nenhum diagnóstico registrado.</p>}
    </Cartao>
    {mecanico && ["aberta", "em_diagnostico"].includes(ordem.status) && <FormularioDiagnostico id={id} />}
    {mecanico && ordem.status === "em_diagnostico" && !ordem.orcamento && ordem.diagnosticos.length > 0 && <FormularioOrcamento id={id} />}
    {ordem.orcamento && <Cartao titulo="Orçamento" descricao={`Total: ${formatarMoeda(valorItens ?? 0)}`}>
      <div className="mb-3"><BadgeStatus status={ordem.orcamento.status} /></div>
      {ordem.orcamento.observacao && <p className="mb-3 text-sm text-zinc-700">{ordem.orcamento.observacao}</p>}
      <ul className="divide-y divide-zinc-200">{ordem.orcamento.itens.map((item) => <li key={item.id} className="flex justify-between gap-4 py-2 text-sm"><span>{item.quantidade} × {item.descricao} <span className="text-zinc-500">({item.tipo})</span></span><span className="font-medium">{formatarMoeda(item.subtotal)}</span></li>)}</ul>
      {ordem.orcamento.respondidoEm && <p className="mt-3 text-sm text-zinc-600">Respondido em {formatarDataHora(ordem.orcamento.respondidoEm)}</p>}
    </Cartao>}
    {destinos.length > 0 && <Cartao titulo="Atualizar andamento"><BotoesStatus id={id} destinos={destinos} /></Cartao>}
  </div>
}
