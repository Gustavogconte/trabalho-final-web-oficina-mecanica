import { exigirUsuario } from "@/lib/sessao"
import CabecalhoPagina from "../components/CabecalhoPagina"
import FormularioVeiculo from "../components/FormularioVeiculo"
import { cadastrarVeiculo } from "../services/veiculosActions"

/** RF2: só o cliente cadastra veículo; o admin e o mecânico voltam para o painel. */
export default async function NovoVeiculoScreen() {
  await exigirUsuario("cliente")

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6 sm:py-10">
      <CabecalhoPagina
        titulo="Cadastrar veículo"
        descricao="Informe os dados do veículo. Depois do cadastro você já pode pedir um agendamento para ele."
        voltar={{ href: "/veiculos", rotulo: "Meus veículos" }}
      />
      <div className="mt-6 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <FormularioVeiculo
          acao={cadastrarVeiculo}
          rotuloBotao="Cadastrar veículo"
          rotuloEnviando="Cadastrando..."
          voltarPara="/veiculos"
        />
      </div>
    </div>
  )
}
