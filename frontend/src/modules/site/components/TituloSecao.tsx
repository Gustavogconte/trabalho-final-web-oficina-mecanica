import { TituloSecaoProps } from "../types/site"

export default function TituloSecao({ id, rotulo, titulo, descricao, escuro = false }: TituloSecaoProps) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className={`text-sm font-semibold uppercase tracking-widest ${escuro ? "text-faisca-400" : "text-marca-700"}`}>{rotulo}</p>
      <h2 id={id} className={`mt-2 text-3xl font-bold tracking-tight text-balance sm:text-4xl ${escuro ? "text-white" : "text-zinc-900"}`}>
        {titulo}
      </h2>
      {descricao ? <p className={`mt-4 text-base sm:text-lg ${escuro ? "text-zinc-300" : "text-zinc-600"}`}>{descricao}</p> : null}
    </div>
  )
}