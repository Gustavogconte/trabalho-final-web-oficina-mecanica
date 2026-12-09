import Link from "next/link"
import { filtrosAgendamentosSchema } from "@/lib/schemas/agendamentos"
import { exigirUsuario } from "@/lib/sessao"
import CabecalhoPagina from "../components/CabecalhoPagina"
import CartaoAgendamento from "../components/CartaoAgendamento"
import EstadoVazio from "../components/EstadoVazio"
import FiltrosAgendamentos from "../components/FiltrosAgendamentos"
import Paginacao from "../components/Paginacao"
import { listarAgendamentos } from "../services/agendamentosService"
import { hrefDaLista } from "../services/formatacao"
import { AgendamentosScreenProps } from "../types/agendamentos"

const CLASSE_BOTAO =
  "inline-block rounded-md bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"

export default async function AgendamentosScreen({ parametros }: AgendamentosScreenProps) {
  const usuario = await exigirUsuario("cliente", "admin")
  const admin = usuario.papel === "admin"
  const filtros = filtrosAgendamentosSchema.parse(parametros)
  const { itens, meta } = await listarAgendamentos(filtros)
  const filtrando = Boolean(filtros.status || filtros.data)

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      <CabecalhoPagina
        titulo="Agendamentos"
        descricao={
          admin
            ? "Pedidos dos clientes. Abra um pedido solicitado para confirmar e escolher o mecânico."
            : "Acompanhe seus pedidos de agendamento e o andamento de cada um."
        }
        acao={
          admin ? null : (
            <Link href="/agendamentos/novo" className={CLASSE_BOTAO}>
              Novo agendamento
            </Link>
          )
        }
      />

      {/* a key recria o formulário quando os filtros da URL mudam por um link */}
      <FiltrosAgendamentos
        key={`${filtros.status ?? ""}|${filtros.data ?? ""}`}
        status={filtros.status}
        data={filtros.data}
      />

      {itens.length > 0 ? (
        <section aria-labelledby="titulo-resultados" className="mt-6">
          <h2 id="titulo-resultados" className="text-sm text-zinc-600 dark:text-zinc-400">
            {meta.total} {meta.total === 1 ? "agendamento encontrado" : "agendamentos encontrados"}
          </h2>
          <ul className="mt-3 flex flex-col gap-3">
            {itens.map((agendamento) => (
              <li key={agendamento.id}>
                <CartaoAgendamento agendamento={agendamento} mostrarCliente={admin} />
              </li>
            ))}
          </ul>
          <Paginacao filtros={filtros} totalPaginas={meta.totalPaginas} />
        </section>
      ) : meta.total > 0 ? (
        <EstadoVazio
          titulo="Esta página não tem agendamentos"
          descricao={`A lista tem ${meta.totalPaginas} ${meta.totalPaginas === 1 ? "página" : "páginas"}.`}
          acao={
            <Link href={hrefDaLista({ ...filtros, pagina: 1 })} className={CLASSE_BOTAO}>
              Ir para a primeira página
            </Link>
          }
        />
      ) : filtrando ? (
        <EstadoVazio
          titulo="Nenhum agendamento com esses filtros"
          descricao="Tente outro status ou outra data."
          acao={
            <Link href="/agendamentos" className={CLASSE_BOTAO}>
              Limpar filtros
            </Link>
          }
        />
      ) : admin ? (
        <EstadoVazio
          titulo="Nenhum agendamento por enquanto"
          descricao="Os pedidos dos clientes aparecem aqui assim que forem feitos."
        />
      ) : (
        <EstadoVazio
          titulo="Você ainda não tem agendamentos"
          descricao="Peça um horário para a manutenção ou o reparo do seu veículo."
          acao={
            <Link href="/agendamentos/novo" className={CLASSE_BOTAO}>
              Pedir agendamento
            </Link>
          }
        />
      )}
    </div>
  )
}
