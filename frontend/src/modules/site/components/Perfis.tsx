import Icone, { NomeIcone } from "./Icone"
import TituloSecao from "./TituloSecao"

const PERFIS: { icone: NomeIcone; titulo: string; itens: string[] }[] = [
  {
    icone: "usuario",
    titulo: "Cliente",
    itens: ["Cadastra os próprios veículos", "Solicita e cancela agendamentos", "Aprova ou rejeita orçamentos", "Consulta o histórico de manutenções"],
  },
  {
    icone: "chave",
    titulo: "Mecânico",
    itens: ["Vê as ordens de serviço que são dele", "Registra diagnósticos", "Monta o orçamento com peças e serviços", "Inicia e conclui a execução"],
  },
  {
    icone: "escudo",
    titulo: "Administrador",
    itens: ["Confirma agendamentos e escolhe o mecânico", "Cancela quando preciso", "Acompanha todas as ordens de serviço", "Vê os veículos e orçamentos da oficina"],
  },
]

export default function Perfis() {
  return (
    <section aria-labelledby="titulo-perfis" className="tema-escuro relative isolate overflow-hidden bg-asfalto-950 px-4 py-20 sm:px-6">
      <div aria-hidden="true" className="textura-grade absolute inset-0 -z-10" />
      <TituloSecao
        id="titulo-perfis"
        rotulo="Para quem é"
        titulo="Cada pessoa vê o que precisa"
        descricao="O acesso muda conforme o perfil, e cada um só enxerga o que é seu."
        escuro
      />
      <ul className="mx-auto mt-14 grid max-w-6xl gap-5 md:grid-cols-3">
        {PERFIS.map((perfil) => (
          <li
            key={perfil.titulo}
            className="group rounded-2xl border border-white/10 bg-linear-to-b from-asfalto-800 to-asfalto-900 p-7 transition duration-300 hover:border-marca-500/60 hover:shadow-2xl hover:shadow-marca-900/30 motion-safe:hover:-translate-y-1"
          >
            <span className="flex size-12 items-center justify-center rounded-xl bg-marca-500/15 text-marca-400 ring-1 ring-marca-500/30">
              <Icone nome={perfil.icone} />
            </span>
            <h3 className="mt-5 text-xl font-semibold text-white">{perfil.titulo}</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-zinc-300">
              {perfil.itens.map((item) => (
                <li key={item} className="flex gap-2">
                  <span aria-hidden="true" className="mt-1.5 size-1.5 shrink-0 rounded-full bg-faisca-400" />
                  {item}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  )
}