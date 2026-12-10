import Link from "next/link"
import type { Papel } from "@/lib/schemas/auth"
import { listarAgendamentos } from "@/modules/agendamentos/services/agendamentosService"
import { listarOrcamentos } from "@/modules/orcamentos/services/orcamentosService"
import { listarOrdensServico } from "@/modules/ordens-servico/services/ordensServicoService"

export default async function ResumoPendencias({ papel }: { papel: Papel }) {
  let quantidade = 0
  let rotulo = ""
  let href = ""
  if (papel === "admin") {
    const pendentes = await listarAgendamentos({ pagina: 1, status: "solicitado" })
    quantidade = pendentes.meta.total
    rotulo = "agendamentos aguardando confirmação"
    href = "/agendamentos?visao=lista&status=solicitado"
  } else if (papel === "cliente") {
    const pendentes = await listarOrcamentos(1, "pendente")
    quantidade = pendentes.meta.total
    rotulo = "orçamentos aguardando sua resposta"
    href = "/orcamentos?status=pendente"
  } else {
    const status = ["aberta", "em_diagnostico", "aguardando_aprovacao", "aprovada", "em_execucao"] as const
    const listas = await Promise.all(status.map((situacao) => listarOrdensServico({ pagina: 1, status: situacao })))
    quantidade = listas.reduce((soma, lista) => soma + lista.meta.total, 0)
    rotulo = "ordens de serviço em andamento"
    href = "/ordens-servico"
  }
  return <section aria-label="Pendências" className="mt-6 rounded-2xl border border-orange-200 bg-orange-50 p-5">
    <p className="text-sm font-medium text-orange-950">Você tem</p>
    <p className="mt-1 text-3xl font-extrabold text-orange-950">{quantidade}</p>
    <p className="mt-1 text-sm text-orange-900">{rotulo}</p>
    {quantidade > 0 && <Link href={href} className="mt-3 inline-flex font-semibold text-orange-950 underline underline-offset-4">Ver pendências</Link>}
  </section>
}
