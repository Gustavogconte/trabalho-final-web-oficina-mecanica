export default function Carregando() {
  return <div role="status" aria-live="polite" className="mx-auto w-full max-w-5xl space-y-4 px-4 py-8"><span className="sr-only">Carregando os relatórios...</span><div className="h-9 w-72 animate-pulse rounded bg-zinc-200" /><div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[1, 2, 3, 4].map((item) => <div key={item} className="h-24 animate-pulse rounded-xl bg-zinc-100" />)}</div><div className="h-64 animate-pulse rounded-xl bg-zinc-100" /></div>
}
