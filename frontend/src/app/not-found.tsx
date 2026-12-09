import Link from "next/link"

export default function NotFound() {
  return <main className="tema-escuro flex min-h-screen flex-1 items-center justify-center bg-asfalto-950 px-4 text-center text-white"><div className="max-w-lg"><p className="text-sm font-bold uppercase tracking-[0.2em] text-faisca-400">Erro 404</p><h1 className="mt-4 text-4xl font-black sm:text-5xl">Página não encontrada</h1><p className="mt-4 text-zinc-300">O endereço pode ter mudado ou não existe. Vamos voltar para um caminho conhecido?</p><Link href="/" className="mt-7 inline-flex rounded-xl bg-marca-500 px-5 py-3 font-bold text-asfalto-950 hover:bg-marca-400">Ir para o início</Link></div></main>
}
