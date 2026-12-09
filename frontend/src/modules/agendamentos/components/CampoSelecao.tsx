import { CampoSelecaoProps } from "../types/agendamentos"

export default function CampoSelecao({
  id,
  rotulo,
  opcoes,
  textoVazio,
  erro,
  ...props
}: CampoSelecaoProps) {
  const idErro = `${id}-erro`

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
        {rotulo}
      </label>
      <select
        id={id}
        aria-invalid={erro ? true : undefined}
        aria-describedby={erro ? idErro : undefined}
        className={`w-full rounded-md border bg-white px-3 py-2 text-base text-zinc-900 outline-none transition-colors focus:ring-2 dark:bg-zinc-900 dark:text-zinc-100 ${
          erro
            ? "border-red-500 focus:ring-red-200 dark:focus:ring-red-900"
            : "border-zinc-300 focus:border-zinc-500 focus:ring-zinc-200 dark:border-zinc-700 dark:focus:ring-zinc-800"
        }`}
        {...props}
      >
        <option value="">{textoVazio}</option>
        {opcoes.map((opcao) => (
          <option key={opcao.valor} value={opcao.valor}>
            {opcao.rotulo}
          </option>
        ))}
      </select>
      {erro ? (
        <p id={idErro} role="alert" className="text-sm text-red-600 dark:text-red-400">
          {erro}
        </p>
      ) : null}
    </div>
  )
}
