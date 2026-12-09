import Link from "next/link"
import { LinkBotaoProps } from "../types/veiculos"

/** Link com cara de botão, para as ações principais das telas de veículos. */
export default function LinkBotao({ href, children }: LinkBotaoProps) {
  return (
    <Link
      href={href}
      className="inline-block rounded-md bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
    >
      {children}
    </Link>
  )
}
