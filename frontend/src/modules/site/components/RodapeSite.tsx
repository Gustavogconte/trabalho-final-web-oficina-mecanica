import Link from "next/link"
import { LINKS_SITE } from "../services/navegacao"
import Logo from "./Logo"

export default function RodapeSite() {
  return (
    <footer className="tema-escuro border-t border-white/10 bg-asfalto-950 text-zinc-300">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-zinc-400">
            Agendamentos, ordens de serviço, orçamentos e histórico de manutenções da oficina em um só lugar.
          </p>
        </div>

        <nav aria-label="Rodapé">
          <h2 className="text-sm font-semibold text-white">O site</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {LINKS_SITE.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="rounded hover:text-faisca-400">
                  {link.rotulo}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-semibold text-white">Sua conta</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/login" className="rounded hover:text-faisca-400">
                Entrar
              </Link>
            </li>
            <li>
              <Link href="/cadastro" className="rounded hover:text-faisca-400">
                Cadastre-se
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <p className="border-t border-white/10 px-4 py-4 text-center text-xs text-zinc-400">
        © {new Date().getFullYear()} Oficina Mecânica. Sistema de gestão de oficinas.
      </p>
    </footer>
  )
}