import Link from "next/link"
import TituloSecao from "../components/TituloSecao"

export default function SobreScreen() {
  return <div className="mx-auto w-full max-w-4xl px-4 py-16 sm:px-6 sm:py-24">
    <TituloSecao id="sobre-titulo" rotulo="Sobre o sistema" titulo="Mais clareza em cada etapa da oficina" descricao="Uma plataforma para reunir informações que costumam ficar espalhadas entre conversas e anotações." />
    <div className="mt-10 space-y-5 text-lg leading-8 text-zinc-700"><p>O sistema conecta o cadastro de veículos ao fluxo de atendimento: o cliente solicita um agendamento, a oficina organiza a solicitação e, quando confirmada, acompanha a ordem de serviço.</p><p>Durante o atendimento, o mecânico registra diagnósticos e prepara um orçamento. O cliente pode consultar os itens e responder ao orçamento; ao longo do processo, os status ajudam todos a entender o andamento.</p><p>Depois, as ordens concluídas ficam disponíveis no histórico do veículo. Cada perfil acessa as ferramentas adequadas ao seu papel: cliente, mecânico ou administrador.</p></div>
    <Link href="/cadastro" className="mt-8 inline-flex rounded-xl bg-marca-700 px-5 py-3 font-semibold text-white transition-colors hover:bg-marca-800">Criar cadastro de cliente</Link>
  </div>
}
