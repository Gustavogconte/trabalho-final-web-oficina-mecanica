import { type NextRequest, NextResponse } from "next/server"
import { COOKIE_TOKEN } from "@/lib/api"

/**
 * Evita abrir a área logada sem o cookie da sessão.
 * A validação de verdade do token acontece na API (guards) e no layout do painel.
 */
export function proxy(request: NextRequest) {
  if (request.cookies.has(COOKIE_TOKEN)) {
    return NextResponse.next()
  }

  const { pathname, search } = request.nextUrl
  const login = new URL("/login", request.url)
  login.searchParams.set("destino", `${pathname}${search}`)
  return NextResponse.redirect(login)
}

export const config = {
  matcher: [
    "/painel/:path*",
    "/veiculos/:path*",
    "/agendamentos/:path*",
    "/ordens-servico/:path*",
    "/orcamentos/:path*",
    "/relatorios/:path*",
    "/clientes/:path*",
    "/usuarios/:path*",
  ],
}
