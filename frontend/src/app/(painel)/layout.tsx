import SessaoProvider from "@/app/_providers/SessaoProvider"
import { exigirUsuario } from "@/lib/sessao"
import { CabecalhoPainel } from "@/modules/painel"

/** Layout da área logada: confere o token na API e entrega o usuário ao Context. */
export default async function PainelLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const usuario = await exigirUsuario()

  return (
    <SessaoProvider usuario={usuario}>
      <div className="flex flex-1 flex-col bg-zinc-50 dark:bg-zinc-950">
        <CabecalhoPainel />
        <main className="flex flex-1 flex-col">{children}</main>
      </div>
    </SessaoProvider>
  )
}
