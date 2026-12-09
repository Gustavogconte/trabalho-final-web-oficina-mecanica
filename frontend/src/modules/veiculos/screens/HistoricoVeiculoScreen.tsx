import { notFound } from "next/navigation"
import { paginaSchema } from "@/lib/schemas/veiculos"
import { exigirUsuario } from "@/lib/sessao"
import CabecalhoPagina from "../components/CabecalhoPagina"
import EstadoVazio from "../components/EstadoVazio"
import LinkBotao from "../components/LinkBotao"
import OrdemHistorico from "../components/OrdemHistorico"
import PaginacaoVeiculos from "../components/PaginacaoVeiculos"
import { hrefDoHistorico } from "../services/formatacao"
import { buscarHistorico, buscarVeiculo } from "../services/veiculosService"
import { HistoricoVeiculoScreenProps } from "../types/veiculos"

/** RF9: as manutenções do veículo em forma de linha do tempo, da mais recente para a mais antiga. */
export default async function HistoricoVeiculoScreen({ id, pagina }: HistoricoVeiculoScreenProps) {
  const usuario = await exigirUsuario("cliente", "admin")

  const idVeiculo = Number(id)
  if (!Number.isInteger(idVeiculo) || idVeiculo < 1) {
    notFound()
  }
  const numeroPagina = paginaSchema.parse(pagina)

  // as duas consultas não dependem uma da outra, então rodam ao mesmo tempo
  const [veiculo, historico] = await Promise.all([
    buscarVeiculo(idVeiculo),
    buscarHistorico(idVeiculo, numeroPagina),
  ])
  if (!veiculo || !historico) {
    notFound()
  }

  const { itens, meta } = historico
  const dono = usuario.id === veiculo.clienteId

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <CabecalhoPagina
        titulo="Histórico de manutenções"
        descricao={`${veiculo.marca} ${veiculo.modelo} · Placa ${veiculo.placa} · Ano ${veiculo.anoFabricacao}`}
        voltar={{ href: `/veiculos/${veiculo.id}`, rotulo: "Voltar ao veículo" }}
      />

      {itens.length > 0 ? (
        <section aria-labelledby="titulo-historico" className="mt-6">
          <h2 id="titulo-historico" className="text-sm text-zinc-600 dark:text-zinc-400">
            {meta.total} {meta.total === 1 ? "ordem de serviço" : "ordens de serviço"}
          </h2>
          {/* a borda da esquerda e os pontos formam a linha do tempo */}
          <ol className="mt-3 flex flex-col gap-4 border-l-2 border-zinc-200 pl-5 dark:border-zinc-800">
            {itens.map((ordem) => (
              <li key={ordem.id} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute top-6 -left-[27px] h-3 w-3 rounded-full border-2 border-white bg-zinc-900 dark:border-zinc-950 dark:bg-zinc-100"
                />
                <OrdemHistorico ordem={ordem} />
              </li>
            ))}
          </ol>
          <PaginacaoVeiculos
            pagina={numeroPagina}
            totalPaginas={meta.totalPaginas}
            hrefDaPagina={(numero) => hrefDoHistorico(veiculo.id, numero)}
          />
        </section>
      ) : meta.total > 0 ? (
        <EstadoVazio
          titulo="Esta página do histórico está vazia"
          descricao="O histórico tem menos páginas do que o endereço pediu."
          acao={<LinkBotao href={hrefDoHistorico(veiculo.id, 1)}>Ir para a primeira página</LinkBotao>}
        />
      ) : (
        <EstadoVazio
          titulo="Nenhuma manutenção registrada"
          descricao="As ordens de serviço deste veículo aparecem aqui assim que um agendamento for confirmado."
          acao={
            dono ? <LinkBotao href={`/agendamentos/novo?veiculoId=${veiculo.id}`}>Pedir agendamento</LinkBotao> : null
          }
        />
      )}
    </div>
  )
}
