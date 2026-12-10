import { CampoTextoProps } from "../types/auth"

export default function CampoTexto({ id, rotulo, erro, dica, fim, ...props }: CampoTextoProps) {
  const idDica = `${id}-dica`
  const idErro = `${id}-erro`
  const descricao = erro ? idErro : dica ? idDica : undefined

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
        {rotulo}
      </label>
      <div className="relative">
      <input
        id={id}
        aria-invalid={erro ? true : undefined}
        aria-describedby={descricao}
        className={`w-full ${fim ? "pr-11" : ""} rounded-md border bg-white px-3 py-2 text-base text-zinc-900 outline-none transition-colors focus:ring-2 dark:bg-zinc-900 dark:text-zinc-100 ${
          erro
            ? "border-red-500 focus:ring-red-200 dark:focus:ring-red-900"
            : "border-zinc-300 focus:border-zinc-500 focus:ring-zinc-200 dark:border-zinc-700 dark:focus:ring-zinc-800"
        }`}
        {...props}
      />
      {fim ? <div className="absolute inset-y-0 right-0 flex items-center pr-1.5">{fim}</div> : null}
      </div>
      {erro ? (
        <p id={idErro} role="alert" className="text-sm text-red-600 dark:text-red-400">
          {erro}
        </p>
      ) : dica ? (
        <p id={idDica} className="text-xs text-zinc-500">
          {dica}
        </p>
      ) : null}
    </div>
  )
}
