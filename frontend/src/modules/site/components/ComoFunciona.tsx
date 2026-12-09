import Icone, { NomeIcone } from "./Icone"
import TituloSecao from "./TituloSecao"

const ETAPAS: { icone: NomeIcone; titulo: string; descricao: string }[] = [
  { icone: "carro", titulo: "Cadastre o veículo", descricao: "Marca, modelo, placa e ano ficam salvos na sua conta." },
  { icone: "calendario", titulo: "Peça o agendamento", descricao: "Escolha data e hora e conte o problema ou o serviço desejado." },
  { icone: "lupa", titulo: "Diagnóstico", descricao: "A oficina confirma, define o mecânico e ele registra o que encontrou." },
  { icone: "prancheta", titulo: "Aprove o orçamento", descricao: "Peças e serviços item a item. Você aprova ou rejeita pelo sistema." },
  { icone: "historico", titulo: "Histórico guardado", descricao: "Cada serviço concluído entra no histórico de manutenções do carro." },
]

export default function ComoFunciona() {
  return (
    <section aria-labelledby="titulo-como-funciona" className="bg-white px-4 py-20 sm:px-6">
      <TituloSecao
        id="titulo-como-funciona"
        rotulo="Como funciona"
        titulo="Do agendamento ao histórico, sem ligação nem papel"
        descricao="Cada etapa fica registrada e o cliente acompanha o status do carro a qualquer hora."
      />
      <ol className="mx-auto mt-14 grid max-w-6xl gap-5 sm:grid-cols-2 lg:grid-cols-5">
        {ETAPAS.map((etapa, indice) => (
          <li
            key={etapa.titulo}
            className="group relative rounded-2xl border border-zinc-200 bg-fundo p-6 transition duration-300 hover:border-marca-300 hover:shadow-xl hover:shadow-marca-900/5 motion-safe:hover:-translate-y-1"
          >
            <span className="flex size-12 items-center justify-center rounded-xl bg-asfalto-900 text-faisca-400 transition-colors group-hover:bg-marca-700 group-hover:text-white">
              <Icone nome={etapa.icone} />
            </span>
            <p className="mt-5 text-xs font-bold tracking-widest text-marca-700">ETAPA {indice + 1}</p>
            <h3 className="mt-1 text-lg font-semibold text-zinc-900">{etapa.titulo}</h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600">{etapa.descricao}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}