import Link from "next/link"
import { CartaoAtalhoProps } from "../types/painel"

export default function CartaoAtalho({ atalho }: CartaoAtalhoProps) {
  return (
    <Link
      href={atalho.href}
      className="flex h-full flex-col gap-1 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
    >
      <span className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
        {atalho.titulo}
      </span>
      <span className="text-sm text-zinc-600 dark:text-zinc-400">{atalho.descricao}</span>
    </Link>
  )
}
