import { CampoOpcoesProps } from "../types/agendamentos"

/** Grupo de botões de opção: cada input recebe o mesmo register() do react-hook-form. */
export default function CampoOpcoes({ id, legenda, opcoes, registro, erro }: CampoOpcoesProps) {
  const idErro = `${id}-erro`

  return (
    <fieldset aria-describedby={erro ? idErro : undefined} className="flex flex-col gap-2">
      <legend className="mb-1 text-sm font-medium text-zinc-800 dark:text-zinc-200">{legenda}</legend>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {opcoes.map((opcao) => (
          <label
            key={opcao.valor}
            className={`flex cursor-pointer gap-3 rounded-md border bg-white p-3 transition-colors has-checked:border-zinc-900 has-checked:bg-zinc-50 dark:bg-zinc-900 dark:has-checked:border-zinc-100 dark:has-checked:bg-zinc-800 ${
              erro ? "border-red-500" : "border-zinc-300 dark:border-zinc-700"
            }`}
          >
            <input
              type="radio"
              value={opcao.valor}
              className="mt-0.5 h-4 w-4 shrink-0 accent-zinc-900 dark:accent-zinc-100"
              {...registro}
            />
            <span className="flex flex-col">
              <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                {opcao.rotulo}
              </span>
              {opcao.descricao ? (
                <span className="text-xs text-zinc-500">{opcao.descricao}</span>
              ) : null}
            </span>
          </label>
        ))}
      </div>
      {erro ? (
        <p id={idErro} role="alert" className="text-sm text-red-600 dark:text-red-400">
          {erro}
        </p>
      ) : null}
    </fieldset>
  )
}
