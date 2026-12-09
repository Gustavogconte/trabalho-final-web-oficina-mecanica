"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { LINKS_SITE, linkSiteAtivo } from "../services/navegacao"
import Logo from "./Logo"

/** Cabeçalho das páginas públicas, com menu recolhido no celular. */
export default function CabecalhoSite() {
  const caminhoAtual = usePathname()
  const [menuAberto, setMenuAberto] = useState(false)

  return (
    <header
      className="tema-escuro sticky top-0 z-40 border-b border-white/10 bg-asfalto-950/90 backdrop-blur-md"
      onKeyDown={(evento) => {
        if (evento.key === "Escape") {
          setMenuAberto(false)
        }
      }}
    >
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Logo />

        <nav aria-label="Principal" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {LINKS_SITE.map((link) => {
              const ativo = linkSiteAtivo(caminhoAtual, link.href)
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={ativo ? "page" : undefined}
                    className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      ativo ? "text-faisca-400" : "text-zinc-300 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    {link.rotulo}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <Link
            href="/login"
            className="rounded-lg border border-white/20 px-4 py-2 text-sm font-semibold text-white transition-colors hover:border-white/40 hover:bg-white/5"
          >
            Entrar
          </Link>
          <Link
            href="/cadastro"
            className="rounded-lg bg-marca-500 px-4 py-2 text-sm font-semibold text-asfalto-950 shadow-lg shadow-marca-900/30 transition-colors hover:bg-marca-400"
          >
            Cadastre-se
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMenuAberto((aberto) => !aberto)}
          aria-expanded={menuAberto}
          aria-controls="menu-site"
          className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-sm font-medium text-white md:hidden"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {menuAberto ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
          {menuAberto ? "Fechar" : "Menu"}
        </button>
      </div>

      <nav id="menu-site" aria-label="Principal no celular" className={`${menuAberto ? "block" : "hidden"} border-t border-white/10 md:hidden`}>
        <ul className="flex flex-col gap-1 px-4 py-3">
          {LINKS_SITE.map((link) => {
            const ativo = linkSiteAtivo(caminhoAtual, link.href)
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setMenuAberto(false)}
                  aria-current={ativo ? "page" : undefined}
                  className={`block rounded-lg px-3 py-2.5 text-base font-medium ${
                    ativo ? "bg-white/5 text-faisca-400" : "text-zinc-200 hover:bg-white/5"
                  }`}
                >
                  {link.rotulo}
                </Link>
              </li>
            )
          })}
          <li className="mt-2 grid grid-cols-2 gap-2">
            <Link
              href="/login"
              onClick={() => setMenuAberto(false)}
              className="rounded-lg border border-white/20 px-4 py-2.5 text-center text-sm font-semibold text-white"
            >
              Entrar
            </Link>
            <Link
              href="/cadastro"
              onClick={() => setMenuAberto(false)}
              className="rounded-lg bg-marca-500 px-4 py-2.5 text-center text-sm font-semibold text-asfalto-950"
            >
              Cadastre-se
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  )
}