export interface LinkSite {
  href: string
  rotulo: string
}

export interface LogoProps {
  /** Esconde o nome no celular quando falta espaço. */
  compacto?: boolean
}

export interface TituloSecaoProps {
  /** Id do título, para o aria-labelledby da seção. */
  id: string
  rotulo: string
  titulo: string
  descricao?: string
  /** Cores para fundo escuro. */
  escuro?: boolean
}
