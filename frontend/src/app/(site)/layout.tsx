import { CabecalhoSite, RodapeSite } from "@/modules/site"

/** Layout das páginas públicas: cabeçalho, conteúdo e rodapé. */
export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <div className="flex flex-1 flex-col bg-fundo">
      <a
        href="#conteudo"
        className="sr-only z-50 rounded-lg bg-faisca-400 px-4 py-2 font-semibold text-asfalto-950 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Pular para o conteúdo
      </a>
      <CabecalhoSite />
      <main id="conteudo" tabIndex={-1} className="flex flex-1 flex-col outline-none">
        {children}
      </main>
      <RodapeSite />
    </div>
  )
}