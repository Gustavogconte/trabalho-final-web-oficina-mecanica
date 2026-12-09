import { formatarData, formatarDataHora, formatarMoeda, rotulo } from "../services/formatacao"
import { OrdemHistoricoProps } from "../types/veiculos"
import SeloStatus from "./SeloStatus"

/** Um ponto da linha do tempo: uma OS com o agendamento, os diagnósticos e o orçamento. */
export default function OrdemHistorico({ ordem }: OrdemHistoricoProps) {
  const { agendamento, orcamento } = ordem

  return (
    <article className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
          {rotulo(agendamento.tipo)} em {formatarDataHora(agendamento.dataHora)}
        </h3>
        <SeloStatus status={ordem.status} />
      </header>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        OS #{ordem.id} · Mecânico: {ordem.mecanico.nome}
        {ordem.concluidaEm ? ` · Concluída em ${formatarData(ordem.concluidaEm)}` : ""}
      </p>
      <p className="mt-3 text-sm text-zinc-800 dark:text-zinc-200">
        <span className="font-medium">Pedido do cliente:</span> {agendamento.descricao}
      </p>

      <section className="mt-4">
        <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Diagnósticos</h4>
        {ordem.diagnosticos.length === 0 ? (
          <p className="mt-1 text-sm text-zinc-500">Nenhum diagnóstico registrado ainda.</p>
        ) : (
          <ul className="mt-2 flex flex-col gap-2">
            {ordem.diagnosticos.map((diagnostico) => (
              <li key={diagnostico.id} className="rounded-md bg-zinc-50 p-3 text-sm dark:bg-zinc-800">
                <p className="text-zinc-800 dark:text-zinc-200">{diagnostico.descricao}</p>
                <p className="mt-1 text-zinc-600 dark:text-zinc-400">
                  <span className="font-medium">Serviços necessários:</span> {diagnostico.servicosNecessarios}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-4">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Orçamento</h4>
          {orcamento ? <SeloStatus status={orcamento.status} /> : null}
        </div>
        {orcamento ? (
          <>
            {/* a tabela rola sozinha no celular, sem quebrar a página */}
            <div className="mt-2 overflow-x-auto">
              <table className="w-full min-w-md text-left text-sm">
                <thead className="text-zinc-500">
                  <tr>
                    <th scope="col" className="py-1 pr-3 font-medium">Item</th>
                    <th scope="col" className="py-1 pr-3 font-medium">Tipo</th>
                    <th scope="col" className="py-1 pr-3 text-right font-medium">Qtd.</th>
                    <th scope="col" className="py-1 pr-3 text-right font-medium">Valor unitário</th>
                    <th scope="col" className="py-1 text-right font-medium">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="text-zinc-800 dark:text-zinc-200">
                  {orcamento.itens.map((item) => (
                    <tr key={item.id} className="border-t border-zinc-100 dark:border-zinc-800">
                      <td className="py-1.5 pr-3">{item.descricao}</td>
                      <td className="py-1.5 pr-3">{rotulo(item.tipo)}</td>
                      <td className="py-1.5 pr-3 text-right">{item.quantidade}</td>
                      <td className="py-1.5 pr-3 text-right">{formatarMoeda(item.valorUnitario)}</td>
                      <td className="py-1.5 text-right">{formatarMoeda(item.subtotal)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t border-zinc-300 font-semibold text-zinc-900 dark:border-zinc-700 dark:text-zinc-100">
                    <td colSpan={4} className="py-2 pr-3 text-right">
                      Total
                    </td>
                    <td className="py-2 text-right">{formatarMoeda(orcamento.valorTotal)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
            {orcamento.observacao ? (
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">Observação: {orcamento.observacao}</p>
            ) : null}
          </>
        ) : (
          <p className="mt-1 text-sm text-zinc-500">O orçamento ainda não foi feito.</p>
        )}
      </section>
    </article>
  )
}
