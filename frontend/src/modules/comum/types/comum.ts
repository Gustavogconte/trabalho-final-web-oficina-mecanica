import type { ComponentProps, ReactNode } from "react"

export type VarianteBotao = "primario" | "secundario" | "perigo" | "fantasma"
export type TamanhoBotao = "normal" | "grande"

export type BotaoProps = ComponentProps<"button"> & {
  variante?: VarianteBotao
  tamanho?: TamanhoBotao
  /** Trava o botão e mostra o rótulo de carregamento. */
  carregando?: boolean
  rotuloCarregando?: string
}

/** No React 19 `ref` é uma prop comum, então o register() do react-hook-form chega até o campo. */
export type CampoProps = ComponentProps<"input"> & {
  id: string
  rotulo: string
  erro?: string
  dica?: string
}

export type AreaTextoProps = ComponentProps<"textarea"> & {
  id: string
  rotulo: string
  erro?: string
  dica?: string
}

export interface OpcaoSelecao {
  valor: string
  rotulo: string
}

export type SelecaoProps = ComponentProps<"select"> & {
  id: string
  rotulo: string
  opcoes: OpcaoSelecao[]
  /** Primeira opção vazia, por exemplo "Selecione". */
  opcaoVazia?: string
  erro?: string
  dica?: string
}

export type TipoAlerta = "sucesso" | "erro" | "aviso" | "info"

export interface AlertaProps {
  tipo?: TipoAlerta
  titulo?: string
  children: ReactNode
}

export interface EstadoVazioProps {
  titulo: string
  descricao: string
  acao?: ReactNode
}

export interface PaginacaoProps {
  pagina: number
  totalPaginas: number
  /** Caminho da tela, por exemplo "/agendamentos". */
  caminho: string
  /** searchParams da página; os filtros vão junto em cada link. */
  parametros?: Record<string, string | string[] | undefined>
}

export type StatusAgendamento = "solicitado" | "confirmado" | "cancelado" | "concluido"
export type StatusOrdemServico =
  | "aberta"
  | "em_diagnostico"
  | "aguardando_aprovacao"
  | "aprovada"
  | "em_execucao"
  | "concluida"
  | "cancelada"
export type StatusOrcamento = "pendente" | "aprovado" | "rejeitado"
export type Status = StatusAgendamento | StatusOrdemServico | StatusOrcamento

export interface BadgeStatusProps {
  status: Status
}

export interface CartaoProps {
  titulo?: string
  descricao?: string
  acao?: ReactNode
  children?: ReactNode
  className?: string
}