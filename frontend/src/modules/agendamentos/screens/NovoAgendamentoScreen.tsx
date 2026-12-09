import Link from "next/link"
import { exigirUsuario } from "@/lib/sessao"
import CabecalhoPagina from "../components/CabecalhoPagina"
import EstadoVazio from "../components/EstadoVazio"
import NovoAgendamentoForm from "../components/NovoAgendamentoForm"
import { listarVeiculosDoCliente } from "../services/agendamentosService"
import { agoraNaOficina } from "../services/formatacao"
import { NovoAgendamentoScreenProps } from "../types/agendamentos"

export default async function NovoAgendamentoScreen({ veiculoId }: NovoAgendamentoScreenProps) {
  await exigirUsuario("cliente")
  const veiculos = await listarVeiculosDoCliente()
  // só aceita o ?veiculoId= se for um veículo do próprio cliente
  const veiculoInicial =
    veiculoId && veiculos.some((veiculo) => String(veiculo.id) === veiculoId) ? veiculoId : ""

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6 sm:py-10">
      <CabecalhoPagina
        titulo="Novo agendamento"
        descricao="Escolha o veículo, o dia e o horário. A oficina confirma o pedido e define o mecânico responsável."
        voltar={{ href: "/agendamentos", rotulo: "Agendamentos" }}
      />

      {veiculos.length === 0 ? (
        <EstadoVazio
          titulo="Você ainda não tem veículos cadastrados"
          descricao="Cadastre um veículo para pedir um agendamento."
          acao={
            <Link
              href="/veiculos/novo"
              className="inline-block rounded-md bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              Cadastrar veículo
            </Link>
          }
        />
      ) : (
        <div className="mt-6 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <NovoAgendamentoForm
            veiculos={veiculos}
            veiculoInicial={veiculoInicial}
            dataMinima={agoraNaOficina()}
          />
        </div>
      )}
    </div>
  )
}
