import { type FiltrosVeiculos, filtrosVeiculosSchema } from "@/lib/schemas/veiculos"
import { exigirUsuario } from "@/lib/sessao"
import AvisoVeiculo from "../components/AvisoVeiculo"
import BuscaVeiculos from "../components/BuscaVeiculos"
import CabecalhoPagina from "../components/CabecalhoPagina"
import CartaoVeiculo from "../components/CartaoVeiculo"
import EstadoVazio from "../components/EstadoVazio"
import LinkBotao from "../components/LinkBotao"
import PaginacaoVeiculos from "../components/PaginacaoVeiculos"
import { hrefDaLista } from "../services/formatacao"
import { listarVeiculos } from "../services/veiculosService"
import { VeiculosScreenProps } from "../types/veiculos"

// mensagem da lista vazia, que muda conforme o motivo
function ListaVazia({ admin, filtros, total }: { admin: boolean; filtros: FiltrosVeiculos; total: number }) {
  // tem veículos, mas a página da URL passou da última (por exemplo ?pagina=9)
  if (total > 0) {
    return (
      <EstadoVazio
        titulo="Esta página não tem veículos"
        descricao="A lista tem menos páginas do que o endereço pediu."
        acao={<LinkBotao href={hrefDaLista(filtros.busca, 1)}>Ir para a primeira página</LinkBotao>}
      />
    )
  }
  if (filtros.busca) {
    return (
      <EstadoVazio
        titulo="Nenhum veículo encontrado"
        descricao={`Nenhuma placa ou modelo combina com "${filtros.busca}".`}
        acao={<LinkBotao href="/veiculos">Limpar busca</LinkBotao>}
      />
    )
  }
  if (admin) {
    return (
      <EstadoVazio
        titulo="Nenhum veículo cadastrado"
        descricao="Os veículos aparecem aqui assim que os clientes cadastrarem."
      />
    )
  }
  return (
    <EstadoVazio
      titulo="Você ainda não cadastrou veículos"
      descricao="Cadastre um veículo para pedir agendamentos e acompanhar as manutenções."
      acao={<LinkBotao href="/veiculos/novo">Cadastrar veículo</LinkBotao>}
    />
  )
}

export default async function VeiculosScreen({ parametros }: VeiculosScreenProps) {
  const usuario = await exigirUsuario("cliente", "admin")
  const admin = usuario.papel === "admin"
  const filtros = filtrosVeiculosSchema.parse(parametros)
  const { itens, meta } = await listarVeiculos(filtros)
  // depois de remover um veículo, a action volta para cá com ?aviso=removido
  const aviso = typeof parametros.aviso === "string" ? parametros.aviso : undefined

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      <CabecalhoPagina
        titulo={admin ? "Veículos" : "Meus veículos"}
        descricao={
          admin
            ? "Veículos cadastrados pelos clientes da oficina."
            : "Seus veículos cadastrados. Abra um deles para editar ou ver o histórico de manutenções."
        }
        acao={admin ? null : <LinkBotao href="/veiculos/novo">Cadastrar veículo</LinkBotao>}
      />

      <AvisoVeiculo aviso={aviso} />

      {/* a key recria o campo quando a busca da URL muda por um link, como o Limpar */}
      <BuscaVeiculos key={filtros.busca ?? ""} busca={filtros.busca} />

      {itens.length > 0 ? (
        <section aria-labelledby="titulo-resultados" className="mt-6">
          <h2 id="titulo-resultados" className="text-sm text-zinc-600 dark:text-zinc-400">
            {meta.total} {meta.total === 1 ? "veículo encontrado" : "veículos encontrados"}
          </h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {itens.map((veiculo) => (
              <li key={veiculo.id}>
                <CartaoVeiculo veiculo={veiculo} mostrarDono={admin} />
              </li>
            ))}
          </ul>
          {/* a busca vai junto no link, então trocar de página não perde o filtro */}
          <PaginacaoVeiculos
            pagina={filtros.pagina}
            totalPaginas={meta.totalPaginas}
            hrefDaPagina={(pagina) => hrefDaLista(filtros.busca, pagina)}
          />
        </section>
      ) : (
        <ListaVazia admin={admin} filtros={filtros} total={meta.total} />
      )}
    </div>
  )
}
