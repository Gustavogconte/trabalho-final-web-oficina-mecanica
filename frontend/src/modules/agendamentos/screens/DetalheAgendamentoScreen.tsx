import Link from "next/link"
import { notFound } from "next/navigation"
import type { ReactNode } from "react"
import type { Papel } from "@/lib/schemas/auth"
import type { AgendamentoDetalhe } from "@/lib/schemas/agendamentos"
import { exigirUsuario } from "@/lib/sessao"
import AvisoAgendamento from "../components/AvisoAgendamento"
import CabecalhoPagina from "../components/CabecalhoPagina"
import CancelarAgendamentoForm from "../components/CancelarAgendamentoForm"
import ConfirmarAgendamentoForm from "../components/ConfirmarAgendamentoForm"
import SeloStatus from "../components/SeloStatus"
import { buscarAgendamento, listarMecanicos } from "../services/agendamentosService"
import { formatarDataHora, ROTULOS_TIPO, rotuloStatusOrdemServico } from "../services/formatacao"
import { DetalheAgendamentoScreenProps } from "../types/agendamentos"

const CLASSE_CARTAO =
  "mt-6 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6 dark:border-zinc-800 dark:bg-zinc-900"

/**
 * O que a tela oferece, seguindo a seção 7 do contrato (a API confere de novo):
 * o admin confirma um solicitado; o cliente cancela o próprio solicitado;
 * o admin cancela um solicitado ou um confirmado com a OS ainda aberta.
 */
function acoesPermitidas(agendamento: AgendamentoDetalhe, papel: Papel) {
  const admin = papel === "admin"
  const solicitado = agendamento.status === "solicitado"
  const confirmadoComOsAberta =
    agendamento.status === "confirmado" && agendamento.ordemServico?.status === "aberta"
  return {
    confirmar: admin && solicitado,
    cancelar: solicitado || (admin && confirmadoComOsAberta),
  }
}

function Dado({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">{rotulo}</dt>
      <dd className="text-sm text-zinc-900 dark:text-zinc-100">{children}</dd>
    </div>
  )
}

export default async function DetalheAgendamentoScreen({ id, aviso }: DetalheAgendamentoScreenProps) {
  const usuario = await exigirUsuario("cliente", "admin")
  if (!/^[1-9]\d*$/.test(id)) {
    notFound()
  }
  const agendamento = await buscarAgendamento(Number(id))
  if (!agendamento) {
    notFound()
  }

  const admin = usuario.papel === "admin"
  const acoes = acoesPermitidas(agendamento, usuario.papel)
  const mecanicos = acoes.confirmar ? await listarMecanicos() : []
  const { veiculo, cliente, ordemServico } = agendamento

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <CabecalhoPagina
        titulo={`Agendamento #${agendamento.id}`}
        voltar={{ href: "/agendamentos", rotulo: "Agendamentos" }}
        acao={<SeloStatus status={agendamento.status} />}
      />

      <AvisoAgendamento aviso={aviso} status={agendamento.status} />

      <section aria-labelledby="titulo-dados" className={CLASSE_CARTAO}>
        <h2 id="titulo-dados" className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
          Dados do pedido
        </h2>
        <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Dado rotulo="Data e hora">{formatarDataHora(agendamento.dataHora)}</Dado>
          <Dado rotulo="Tipo">{ROTULOS_TIPO[agendamento.tipo]}</Dado>
          <Dado rotulo="Veículo">
            {veiculo.marca} {veiculo.modelo} · {veiculo.placa} ({veiculo.anoFabricacao})
          </Dado>
          <Dado rotulo="Pedido feito em">{formatarDataHora(agendamento.criadoEm)}</Dado>
          {admin ? (
            <Dado rotulo="Cliente">
              {cliente.nome}
              {cliente.email ? <span className="block text-zinc-600 dark:text-zinc-400">{cliente.email}</span> : null}
              {cliente.telefone ? <span className="block text-zinc-600 dark:text-zinc-400">{cliente.telefone}</span> : null}
            </Dado>
          ) : null}
          <div className="sm:col-span-2">
            <Dado rotulo="Descrição">
              <span className="whitespace-pre-line">{agendamento.descricao}</span>
            </Dado>
          </div>
          {agendamento.observacao ? (
            <div className="sm:col-span-2">
              <Dado rotulo="Observação da oficina">
                <span className="whitespace-pre-line">{agendamento.observacao}</span>
              </Dado>
            </div>
          ) : null}
        </dl>
      </section>

      <section aria-labelledby="titulo-os" className={CLASSE_CARTAO}>
        <h2 id="titulo-os" className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
          Ordem de serviço
        </h2>
        {ordemServico ? (
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-zinc-700 dark:text-zinc-300">
              OS #{ordemServico.id} · {rotuloStatusOrdemServico(ordemServico.status)}
              {ordemServico.mecanico ? ` · Mecânico: ${ordemServico.mecanico.nome}` : null}
            </p>
            <Link
              href={`/ordens-servico/${ordemServico.id}`}
              className="text-sm font-semibold text-zinc-900 underline underline-offset-4 dark:text-zinc-100"
            >
              Ver ordem de serviço
            </Link>
          </div>
        ) : (
          <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
            {agendamento.status === "solicitado"
              ? "A ordem de serviço é aberta quando a oficina confirmar o pedido."
              : "Este agendamento não chegou a ter ordem de serviço."}
          </p>
        )}
      </section>

      {acoes.confirmar ? (
        <section aria-labelledby="titulo-confirmar" className={CLASSE_CARTAO}>
          <h2 id="titulo-confirmar" className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            Confirmar agendamento
          </h2>
          <p className="mt-1 mb-4 text-sm text-zinc-600 dark:text-zinc-400">
            Escolha o mecânico responsável. A ordem de serviço é aberta na mesma hora.
          </p>
          {mecanicos.length > 0 ? (
            <ConfirmarAgendamentoForm id={agendamento.id} mecanicos={mecanicos} />
          ) : (
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Nenhum mecânico cadastrado no sistema.
            </p>
          )}
        </section>
      ) : null}

      {acoes.cancelar ? (
        <section aria-labelledby="titulo-cancelar" className={CLASSE_CARTAO}>
          <h2 id="titulo-cancelar" className="mb-4 text-base font-semibold text-zinc-900 dark:text-zinc-100">
            {admin ? "Cancelar agendamento" : "Cancelar pedido"}
          </h2>
          <CancelarAgendamentoForm
            id={agendamento.id}
            comObservacao={admin}
            aviso={
              ordemServico
                ? `A ordem de serviço #${ordemServico.id} também será cancelada.`
                : undefined
            }
          />
        </section>
      ) : agendamento.status === "confirmado" ? (
        <p className="mt-6 text-sm text-zinc-600 dark:text-zinc-400">
          {admin
            ? "A ordem de serviço já começou, então o agendamento não pode mais ser cancelado."
            : "Para mudar um agendamento já confirmado, fale com a oficina."}
        </p>
      ) : null}
    </div>
  )
}
