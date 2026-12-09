import Link from "next/link"
import Image from "next/image"

const DESTAQUES = [
  { numero: "3", texto: "perfis de acesso" },
  { numero: "6", texto: "etapas da OS acompanhadas" },
  { numero: "1", texto: "histórico por veículo" },
]

export default function Hero() {
  return (
    <section aria-labelledby="titulo-hero" className="tema-escuro hero-fundo relative isolate overflow-hidden">
      <div aria-hidden="true" className="textura-grade absolute inset-0 -z-10" />
      <div
        aria-hidden="true"
        className="absolute -top-24 right-[-10%] -z-10 size-[28rem] rounded-full bg-marca-500/25 blur-3xl motion-safe:animate-brilho"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-[-30%] left-[-15%] -z-10 size-[26rem] rounded-full bg-faisca-400/10 blur-3xl motion-safe:animate-brilho motion-safe:[animation-delay:-3s]"
      />

      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pt-14 pb-16 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pt-24 lg:pb-28">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-faisca-300 motion-safe:animate-subir">
            <span aria-hidden="true" className="size-2 rounded-full bg-faisca-400" />
            Sistema de gestão para oficinas mecânicas
          </p>
          <h1
            id="titulo-hero"
            className="mt-5 text-4xl font-extrabold tracking-tight text-balance text-white sm:text-5xl lg:text-6xl motion-safe:animate-subir motion-safe:[animation-delay:100ms]"
          >
            Do agendamento ao histórico,{" "}
            <span className="bg-linear-to-r from-faisca-300 via-marca-400 to-marca-500 bg-clip-text text-transparent">
              sua oficina em dia.
            </span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-zinc-300 motion-safe:animate-subir motion-safe:[animation-delay:200ms]">
            O cliente agenda e aprova o orçamento pelo celular, o mecânico registra o diagnóstico e a oficina acompanha
            cada ordem de serviço até a entrega do carro.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row motion-safe:animate-subir motion-safe:[animation-delay:300ms]">
            <Link
              href="/cadastro"
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-marca-500 px-6 py-3.5 text-base font-bold text-asfalto-950 shadow-xl shadow-marca-900/40 transition hover:bg-marca-400 motion-safe:hover:-translate-y-0.5"
            >
              Criar minha conta
              <span aria-hidden="true" className="transition-transform motion-safe:group-hover:translate-x-1">
                →
              </span>
            </Link>
            <Link
              href="/servicos"
              className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 text-base font-semibold text-white backdrop-blur transition hover:border-white/40 hover:bg-white/10"
            >
              Ver os serviços
            </Link>
          </div>

          <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-6 motion-safe:animate-subir motion-safe:[animation-delay:400ms]">
            {DESTAQUES.map((destaque) => (
              <div key={destaque.texto} className="flex flex-col">
                <dt className="order-2 mt-1 text-xs leading-snug text-zinc-400 sm:text-sm">{destaque.texto}</dt>
                <dd className="order-1 text-3xl font-extrabold text-white">{destaque.numero}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative motion-safe:animate-subir motion-safe:[animation-delay:250ms]">
          <div aria-hidden="true" className="absolute inset-x-8 bottom-6 h-24 rounded-full bg-marca-500/30 blur-3xl" />
          <figure className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border border-white/15 bg-asfalto-900 shadow-2xl shadow-black/40">
            <Image src="/veiculos/chevrolet-opala-ss-1978.jpg" alt="Chevrolet Opala SS 1978, clássico brasileiro em tom laranja" fill priority sizes="(max-width: 1024px) 100vw, 48vw" className="object-cover" />
            <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-asfalto-950/85 via-transparent to-black/10" />
            <figcaption className="absolute inset-x-0 bottom-0 p-5 text-xs text-white/90 sm:p-6">
              Clássico brasileiro, cuidado em cada detalhe.
              <span className="mt-1 flex flex-wrap gap-x-1">
                <a className="underline underline-offset-2" href="https://commons.wikimedia.org/wiki/File:Chevrolet_Opala_SS_-_1978.jpg" target="_blank" rel="noreferrer">Foto: Niemann333</a>
                <span aria-hidden="true">·</span>
                <a className="underline underline-offset-2" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>
              </span>
            </figcaption>
          </figure>
          <div className="mx-auto mt-2 w-56 rounded-2xl border border-white/10 bg-asfalto-900/80 p-4 shadow-2xl backdrop-blur sm:absolute sm:-top-8 sm:left-0 sm:mt-0">
            <p className="text-xs text-zinc-400">Ordem de serviço</p>
            <p className="mt-1 text-sm font-semibold text-white">Em execução</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-4/5 rounded-full bg-linear-to-r from-marca-500 to-faisca-400" />
            </div>
            <p className="mt-2 text-xs text-zinc-400">Orçamento aprovado pelo cliente</p>
          </div>
        </div>
      </div>
    </section>
  )
}
