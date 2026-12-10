import Link from "next/link"
import { formatarMoeda } from "@/lib/formatadores"
import { exigirUsuario } from "@/lib/sessao"
import { Cartao } from "@/modules/comum"
import BarrasPorStatus from "../components/BarrasPorStatus"
import BlocoNumero from "../components/BlocoNumero"
import FilaMecanico from "../components/FilaMecanico"
import TabelaMecanicos from "../components/TabelaMecanicos"
import { buscarResumo } from "../services/relatoriosService"

// OS que ainda dependem do mecânico (a mesma regra da API)
const EM_ANDAMENTO = ["aberta", "em_diagnostico", "aprovada", "em_execucao"]

function contar(contagens: { status: string; total: number }[], status: string[]) {
  return contagens.filter((item) => status.includes(item.status)).reduce((soma, item) => soma + item.total, 0)
}

/** Admin: números da oficina. Mecânico: o próprio desempenho e a fila de trabalho. */
export default async function RelatoriosScreen() {
  await exigirUsuario("admin", "mecanico")
  const resumo = await buscarResumo()
  const taxa = resumo.taxaAprovacao === null ? "—" : `${resumo.taxaAprovacao}%`
  const oficina = resumo.escopo === "oficina"

  return <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8 sm:px-6">
    <header>
      <p className="text-sm font-semibold uppercase tracking-wide text-orange-700">{oficina ? "Administração" : "Mecânico"}</p>
      <h1 className="mt-1 text-3xl font-bold text-zinc-950">{oficina ? "Relatórios da oficina" : "Meu desempenho"}</h1>
      <p className="mt-2 text-zinc-600">{oficina ? "Visão geral de clientes, atendimentos e orçamentos." : "Suas ordens de serviço, seus orçamentos e o que vem a seguir."}</p>
    </header>

    <section aria-label="Números principais" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {oficina ? <>
        <BlocoNumero rotulo="Clientes" valor={String(resumo.totais.clientes)} detalhe={`${resumo.totais.veiculos} veículos cadastrados`} />
        <BlocoNumero rotulo="OS em andamento" valor={String(contar(resumo.ordensPorStatus, EM_ANDAMENTO))} detalhe={`${resumo.totais.mecanicos} mecânicos na equipe`} />
      </> : <>
        <BlocoNumero rotulo="OS em andamento" valor={String(contar(resumo.ordensPorStatus, EM_ANDAMENTO))} detalhe="dependem de você" />
        <BlocoNumero rotulo="Aguardando o cliente" valor={String(contar(resumo.ordensPorStatus, ["aguardando_aprovacao"]))} detalhe="orçamento enviado" />
      </>}
      <BlocoNumero rotulo="Concluídas no mês" valor={String(resumo.concluidasNoMes)} detalhe="ordens de serviço" />
      <BlocoNumero rotulo="Valor aprovado" valor={formatarMoeda(resumo.valorAprovado)} detalhe={`taxa de aprovação: ${taxa}`} />
    </section>

    {!oficina && <Cartao titulo="Minha fila de trabalho" descricao="As próximas ordens de serviço, pela data do agendamento.">
      <FilaMecanico fila={resumo.fila} />
    </Cartao>}

    <div className="grid gap-6 lg:grid-cols-2">
      <Cartao titulo="Ordens de serviço por status">
        <BarrasPorStatus contagens={resumo.ordensPorStatus} unidade="ordens de serviço" />
      </Cartao>
      <Cartao titulo="Orçamentos por status" descricao={`${formatarMoeda(resumo.valorPendente)} aguardando a resposta dos clientes.`}>
        <BarrasPorStatus contagens={resumo.orcamentosPorStatus} unidade="orçamentos" />
      </Cartao>
      {oficina && <Cartao titulo="Agendamentos por status">
        <BarrasPorStatus contagens={resumo.agendamentosPorStatus} unidade="agendamentos" />
      </Cartao>}
      {oficina && <Cartao titulo="Equipe" descricao="Ordens de serviço de cada mecânico.">
        <TabelaMecanicos mecanicos={resumo.mecanicos} />
      </Cartao>}
    </div>

    {oficina && <p className="text-sm text-zinc-600">Quer ver quem são os clientes? <Link href="/clientes" className="font-semibold text-orange-800 underline underline-offset-4">Abrir a lista de clientes</Link></p>}
  </div>
}
