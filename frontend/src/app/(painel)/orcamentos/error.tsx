"use client"

export default function ErroOrcamentos({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <div className="mx-auto max-w-xl px-4 py-16 text-center"><h1 className="text-2xl font-bold text-zinc-950">Não foi possível carregar os orçamentos</h1><p className="mt-2 text-zinc-600">Verifique a conexão com a oficina e tente novamente.</p><button onClick={reset} className="mt-5 rounded-lg bg-zinc-900 px-4 py-2 font-semibold text-white">Tentar novamente</button></div>
}
