import Link from "next/link"
import TituloSecao from "../components/TituloSecao"

const servicos = [
  ["Manutenção", "Organize as solicitações de manutenção e acompanhe cada etapa do atendimento."],
  ["Reparação", "Registre o problema relatado e acompanhe o diagnóstico e os serviços recomendados."],
  ["Orçamentos e histórico", "Consulte itens, valores e decisões do orçamento, além do histórico de ordens de serviço."],
]

export default function ServicosScreen() {
  return <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
    <TituloSecao id="servicos-titulo" rotulo="O que você acompanha" titulo="Serviços com cada etapa à vista" descricao="Uma experiência organizada para clientes, mecânicos e administração da oficina." />
    <div className="mt-10 grid gap-5 md:grid-cols-3">{servicos.map(([titulo, descricao], i) => <article key={titulo} className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm"><span className="text-sm font-bold text-marca-700">0{i + 1}</span><h2 className="mt-4 text-xl font-bold text-zinc-900">{titulo}</h2><p className="mt-2 leading-7 text-zinc-600">{descricao}</p></article>)}</div>
    <p className="mt-10 text-center text-zinc-600">Conheça também <Link className="font-semibold text-marca-700 underline underline-offset-4" href="/sobre">como o sistema funciona</Link>.</p>
  </div>
}
