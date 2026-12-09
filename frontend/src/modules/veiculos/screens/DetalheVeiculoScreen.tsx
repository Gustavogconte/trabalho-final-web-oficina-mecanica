import Link from "next/link"
import { notFound } from "next/navigation"
import { exigirUsuario } from "@/lib/sessao"
import AvisoVeiculo from "../components/AvisoVeiculo"
import CabecalhoPagina from "../components/CabecalhoPagina"
import FormularioVeiculo from "../components/FormularioVeiculo"
import LinkBotao from "../components/LinkBotao"
import RemoverVeiculo from "../components/RemoverVeiculo"
import { editarVeiculo, removerVeiculo } from "../services/veiculosActions"
import { buscarVeiculo } from "../services/veiculosService"
import { DetalheVeiculoScreenProps } from "../types/veiculos"

const CLASSE_CARTAO =
  "mt-6 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6 dark:border-zinc-800 dark:bg-zinc-900"

export default async function DetalheVeiculoScreen({ id, aviso }: DetalheVeiculoScreenProps) {
  const usuario = await exigirUsuario("cliente", "admin")

  // /veiculos/abc não é um veículo: mostra a página de não encontrado
  const idVeiculo = Number(id)
  if (!Number.isInteger(idVeiculo) || idVeiculo < 1) {
    notFound()
  }
  const veiculo = await buscarVeiculo(idVeiculo)
  if (!veiculo) {
    notFound()
  }

  // só o dono edita e remove; o admin apenas consulta
  const dono = usuario.id === veiculo.clienteId

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <CabecalhoPagina
        titulo={`${veiculo.marca} ${veiculo.modelo}`}
        descricao={`Placa ${veiculo.placa} · Ano ${veiculo.anoFabricacao}`}
        voltar={{ href: "/veiculos", rotulo: dono ? "Meus veículos" : "Veículos" }}
        acao={<LinkBotao href={`/veiculos/${veiculo.id}/historico`}>Ver histórico</LinkBotao>}
      />

      <AvisoVeiculo aviso={aviso} idVeiculo={veiculo.id} />

      <section aria-labelledby="titulo-dados" className={CLASSE_CARTAO}>
        <h2 id="titulo-dados" className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          Dados do veículo
        </h2>
        <dl className="mt-4 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
          <div>
            <dt className="text-zinc-500">Marca</dt>
            <dd className="font-medium text-zinc-900 dark:text-zinc-100">{veiculo.marca}</dd>
          </div>
          <div>
            <dt className="text-zinc-500">Modelo</dt>
            <dd className="font-medium text-zinc-900 dark:text-zinc-100">{veiculo.modelo}</dd>
          </div>
          <div>
            <dt className="text-zinc-500">Placa</dt>
            <dd className="font-mono font-medium text-zinc-900 dark:text-zinc-100">{veiculo.placa}</dd>
          </div>
          <div>
            <dt className="text-zinc-500">Ano</dt>
            <dd className="font-medium text-zinc-900 dark:text-zinc-100">{veiculo.anoFabricacao}</dd>
          </div>
          {!dono && veiculo.cliente ? (
            <div className="col-span-2">
              <dt className="text-zinc-500">Dono</dt>
              <dd className="font-medium text-zinc-900 dark:text-zinc-100">{veiculo.cliente.nome}</dd>
            </div>
          ) : null}
        </dl>
        {dono ? (
          <Link
            href={`/agendamentos/novo?veiculoId=${veiculo.id}`}
            className="mt-5 inline-block text-sm font-semibold text-zinc-900 underline underline-offset-4 dark:text-zinc-100"
          >
            Pedir agendamento para este veículo
          </Link>
        ) : null}
      </section>

      {dono ? (
        <>
          <section aria-labelledby="titulo-edicao" className={CLASSE_CARTAO}>
            <h2 id="titulo-edicao" className="mb-4 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              Editar dados
            </h2>
            {/* o bind prende o id na action, assim o formulário só manda os campos */}
            <FormularioVeiculo
              acao={editarVeiculo.bind(null, veiculo.id)}
              valoresIniciais={{
                marca: veiculo.marca,
                modelo: veiculo.modelo,
                placa: veiculo.placa,
                anoFabricacao: String(veiculo.anoFabricacao),
              }}
              rotuloBotao="Salvar alterações"
              rotuloEnviando="Salvando..."
              voltarPara="/veiculos"
            />
          </section>

          <section aria-labelledby="titulo-remocao" className={CLASSE_CARTAO}>
            <h2 id="titulo-remocao" className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              Remover veículo
            </h2>
            <p className="mt-1 mb-4 text-sm text-zinc-600 dark:text-zinc-400">
              Só dá para remover um veículo sem agendamento ou ordem de serviço em andamento.
            </p>
            <RemoverVeiculo acao={removerVeiculo.bind(null, veiculo.id)} />
          </section>
        </>
      ) : null}
    </div>
  )
}
