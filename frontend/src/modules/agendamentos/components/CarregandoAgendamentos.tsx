/** Esqueleto mostrado pelo loading.tsx enquanto a API responde. */
export default function CarregandoAgendamentos() {
  return (
    <div role="status" className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      <span className="sr-only">Carregando agendamentos...</span>
      <div aria-hidden="true" className="animate-pulse">
        <div className="h-8 w-56 rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="mt-3 h-4 w-80 max-w-full rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="mt-6 h-20 rounded-xl bg-zinc-200 dark:bg-zinc-800" />
        <div className="mt-4 flex flex-col gap-3">
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-28 rounded-xl bg-zinc-200 dark:bg-zinc-800" />
          ))}
        </div>
      </div>
    </div>
  )
}
