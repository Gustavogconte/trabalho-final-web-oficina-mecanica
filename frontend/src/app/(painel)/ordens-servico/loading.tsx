export default function CarregandoOrdensServico() {
  return <div role="status" aria-live="polite" className="mx-auto w-full max-w-5xl space-y-4 px-4 py-8"><span className="sr-only">Carregando ordens de serviço...</span><div className="h-9 w-72 animate-pulse rounded bg-zinc-200" /><div className="grid gap-3 md:grid-cols-2">{[1, 2, 3, 4].map((item) => <div key={item} className="h-40 animate-pulse rounded-2xl bg-zinc-100" />)}</div></div>
}
