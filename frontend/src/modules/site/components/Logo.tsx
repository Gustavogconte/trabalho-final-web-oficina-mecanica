import Link from "next/link"
import { LogoProps } from "../types/site"

/** Engrenagem da marca: os dentes saem do tracejado do círculo. */
export default function Logo({ compacto = false }: LogoProps) {
  return (
    <Link href="/" className="group inline-flex items-center gap-2.5 rounded-lg text-white">
      <span className="flex size-9 items-center justify-center rounded-lg bg-linear-to-br from-marca-400 to-marca-700 shadow-lg shadow-marca-900/40 transition-transform duration-300 motion-safe:group-hover:rotate-12">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 text-asfalto-950" fill="none" stroke="currentColor">
          <circle cx="12" cy="12" r="7" strokeWidth="3.5" strokeDasharray="2.6 2.9" />
          <circle cx="12" cy="12" r="4.6" strokeWidth="1.8" />
          <circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" />
        </svg>
      </span>
      <span className={`${compacto ? "hidden sm:inline" : ""} text-lg font-bold tracking-tight`}>
        Oficina <span className="text-faisca-400">Mecânica</span>
      </span>
    </Link>
  )
}