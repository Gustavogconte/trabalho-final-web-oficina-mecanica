"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { useSessao } from "@/app/_providers/SessaoProvider"
import { itensDoMenu, linkAtivo, ROTULOS_PAPEL } from "../services/painelService"
import BotaoSair from "./BotaoSair"

/** Cabeçalho da área logada: menu conforme o papel, nome do usuário e botão Sair. */
export default function CabecalhoPainel() {
  const { nome, papel } = useSessao()
  const caminhoAtual = usePathname()
  const [menuAberto, setMenuAberto] = useState(false)
  const itens = itensDoMenu(papel)

  return (
    <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/painel" className="text-base font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
          Oficina Mecânica
        </Link>

        <div className="flex items-center gap-3">
          <p className="hidden text-right text-sm leading-tight sm:block">
            <span className="block font-medium text-zinc-900 dark:text-zinc-100">{nome}</span>
            <span className="block text-xs text-zinc-500">{ROTULOS_PAPEL[papel]}</span>
          </p>
          <BotaoSair />
          <button
            type="button"
            onClick={() => setMenuAberto((aberto) => !aberto)}
            aria-expanded={menuAberto}
            aria-controls="menu-painel"
            className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 md:hidden dark:border-zinc-700 dark:text-zinc-200"
          >
            {menuAberto ? "Fechar" : "Menu"}
          </button>
        </div>
      </div>

      <nav
        id="menu-painel"
        aria-label="Menu da área logada"
        className={`${menuAberto ? "block" : "hidden"} border-t border-zinc-200 md:block dark:border-zinc-800`}
      >
        <p className="px-4 pt-3 text-sm text-zinc-600 sm:hidden dark:text-zinc-400">
          {nome} · {ROTULOS_PAPEL[papel]}
        </p>
        <ul className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 py-2 sm:px-6 md:flex-row md:gap-2">
          {itens.map((item) => {
            const ativo = linkAtivo(caminhoAtual, item.href)
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMenuAberto(false)}
                  aria-current={ativo ? "page" : undefined}
                  className={`block rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    ativo
                      ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                      : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  }`}
                >
                  {item.rotulo}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </header>
  )
}
