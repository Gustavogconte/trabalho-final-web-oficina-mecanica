/** Endereço da lista com a busca e a página; a página 1 e a busca vazia ficam fora da URL. */
export function hrefDaLista(busca: string | undefined, pagina: number) {
  const parametros = new URLSearchParams()
  if (busca) {
    parametros.set("busca", busca)
  }
  if (pagina > 1) {
    parametros.set("pagina", String(pagina))
  }
  const consulta = parametros.toString()
  return consulta ? `/veiculos?${consulta}` : "/veiculos"
}
