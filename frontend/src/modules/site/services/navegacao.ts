import { LinkSite } from "../types/site"

export const LINKS_SITE: LinkSite[] = [
  { href: "/", rotulo: "Início" },
  { href: "/servicos", rotulo: "Serviços" },
  { href: "/sobre", rotulo: "Sobre" },
]

/** A página inicial só fica ativa no próprio "/"; as outras também nas subpáginas. */
export function linkSiteAtivo(caminhoAtual: string, href: string) {
  return href === "/" ? caminhoAtual === "/" : caminhoAtual.startsWith(href)
}