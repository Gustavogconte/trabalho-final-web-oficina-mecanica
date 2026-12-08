export interface ItemMenu {
  rotulo: string
  href: string
}

export interface Atalho {
  titulo: string
  descricao: string
  href: string
}

export interface CartaoAtalhoProps {
  atalho: Atalho
}
