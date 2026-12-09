"use client"

import { useEffect } from "react"

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error) }, [error])

  return <main className="tema-escuro flex min-h-screen flex-1 items-center justify-center bg-asfalto-950 px-4 text-center text-white"><div className="max-w-lg"><p className="text-sm font-bold uppercase tracking-[0.2em] text-faisca-400">Algo não saiu como esperado</p><h1 className="mt-4 text-4xl font-black">Tente novamente</h1><p className="mt-4 text-zinc-300">Ocorreu um erro ao carregar esta página. Você pode tentar de novo.</p><button type="button" onClick={reset} className="mt-7 rounded-xl bg-marca-500 px-5 py-3 font-bold text-asfalto-950 hover:bg-marca-400">Tentar de novo</button></div></main>
}
