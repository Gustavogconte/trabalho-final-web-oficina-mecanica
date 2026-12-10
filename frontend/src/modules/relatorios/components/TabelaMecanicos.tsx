type Mecanico = { id: number; nome: string; total: number; concluidas: number; emAndamento: number }

/** Carga e entregas de cada mecânico: tabela, porque o leitor compara linha a linha. */
export default function TabelaMecanicos({ mecanicos }: { mecanicos: Mecanico[] }) {
  if (!mecanicos.length) {
    return <p className="text-sm text-zinc-600">Nenhum mecânico cadastrado.</p>
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">Ordens de serviço por mecânico</caption>
        <thead className="border-b border-zinc-200 text-xs uppercase text-zinc-500">
          <tr>
            <th scope="col" className="py-2 pr-3 font-semibold">Mecânico</th>
            <th scope="col" className="px-3 py-2 text-right font-semibold">Em andamento</th>
            <th scope="col" className="px-3 py-2 text-right font-semibold">Concluídas</th>
            <th scope="col" className="py-2 pl-3 text-right font-semibold">Total de OS</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100">
          {mecanicos.map((mecanico) => (
            <tr key={mecanico.id}>
              <th scope="row" className="py-2.5 pr-3 font-medium text-zinc-900">{mecanico.nome}</th>
              <td className="px-3 py-2.5 text-right tabular-nums">{mecanico.emAndamento}</td>
              <td className="px-3 py-2.5 text-right tabular-nums">{mecanico.concluidas}</td>
              <td className="py-2.5 pl-3 text-right font-semibold tabular-nums">{mecanico.total}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
