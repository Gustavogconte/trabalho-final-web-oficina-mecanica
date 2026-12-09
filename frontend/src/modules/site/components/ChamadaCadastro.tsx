import Link from "next/link"

export default function ChamadaCadastro() {
  return (
    <section aria-labelledby="titulo-chamada" className="px-4 py-20 sm:px-6">
      <div className="relative isolate mx-auto max-w-5xl overflow-hidden rounded-3xl bg-linear-to-br from-marca-700 via-marca-800 to-marca-900 px-6 py-14 text-center shadow-2xl shadow-marca-900/20 sm:px-12">
        <div aria-hidden="true" className="absolute -top-20 -right-20 -z-10 size-72 rounded-full bg-faisca-400/20 blur-3xl motion-safe:animate-brilho" />
        <h2 id="titulo-chamada" className="text-3xl font-bold tracking-tight text-balance text-white sm:text-4xl">
          Seu carro com a manutenção organizada
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base text-marca-50 sm:text-lg">
          Crie sua conta de cliente, cadastre o veículo e peça o primeiro agendamento.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/cadastro"
            className="tema-escuro rounded-xl bg-white px-6 py-3.5 text-base font-bold text-marca-800 shadow-lg transition hover:bg-marca-50 motion-safe:hover:-translate-y-0.5"
          >
            Cadastre-se
          </Link>
          <Link
            href="/login"
            className="tema-escuro rounded-xl border border-white/40 px-6 py-3.5 text-base font-semibold text-white transition hover:bg-white/10"
          >
            Já tenho conta
          </Link>
        </div>
      </div>
    </section>
  )
}