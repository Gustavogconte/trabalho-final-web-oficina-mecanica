import type { ComponentProps, ReactNode } from "react"
import type { EstadoAcao } from "@/lib/acoes"

export interface LoginScreenProps {
  /** Página pedida antes do login, vinda de ?destino=. */
  destino?: string
}

export interface LoginFormProps {
  destino?: string
}

export interface SessaoAtivaProps {
  /** Nome de quem já está logado. */
  nome: string
}

export interface MolduraAuthProps {
  titulo: string
  descricao: string
  rodape: ReactNode
  /** Mais larga no cadastro, que tem os campos de endereço. */
  larga?: boolean
  children: ReactNode
}

/** No React 19 `ref` é uma prop comum, então o register() do react-hook-form chega até o input. */
export type CampoTextoProps = ComponentProps<"input"> & {
  id: string
  rotulo: string
  erro?: string
  dica?: string
  /** Elemento dentro do campo, à direita (o botão de mostrar a senha). */
  fim?: ReactNode
}

export interface MensagemFormularioProps {
  estado: EstadoAcao
}

export interface BotaoEnviarProps {
  enviando: boolean
  rotulo: string
  rotuloEnviando: string
}
