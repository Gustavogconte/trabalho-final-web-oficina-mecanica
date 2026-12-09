import type { ComponentProps, ReactNode } from "react"
import type { UseFormRegisterReturn } from "react-hook-form"
import type {
  AgendamentoLista,
  FiltrosAgendamentos,
  PessoaResumo,
  StatusAgendamento,
  VeiculoResumo,
} from "@/lib/schemas/agendamentos"

export interface Opcao {
  valor: string
  rotulo: string
  descricao?: string
}

export interface CabecalhoPaginaProps {
  titulo: string
  descricao?: string
  voltar?: { href: string; rotulo: string }
  acao?: ReactNode
}

export interface EstadoVazioProps {
  titulo: string
  descricao: string
  acao?: ReactNode
}

/** Como no CampoTexto, o `ref` do register() chega ao elemento como prop comum (React 19). */
export type CampoSelecaoProps = ComponentProps<"select"> & {
  id: string
  rotulo: string
  opcoes: Opcao[]
  textoVazio: string
  erro?: string
}

export type CampoTextoLongoProps = ComponentProps<"textarea"> & {
  id: string
  rotulo: string
  erro?: string
  dica?: string
}

export interface CampoOpcoesProps {
  id: string
  legenda: string
  opcoes: Opcao[]
  registro: UseFormRegisterReturn
  erro?: string
}

export interface NovoAgendamentoScreenProps {
  /** Veículo já escolhido, vindo de ?veiculoId= (por exemplo, a partir da página do veículo). */
  veiculoId?: string
}

export interface NovoAgendamentoFormProps {
  veiculos: VeiculoResumo[]
  veiculoInicial: string
  /** Agora na hora da oficina: o input não oferece horários que já passaram. */
  dataMinima: string
}

export interface AgendamentosScreenProps {
  /** searchParams da página, ainda sem validar. */
  parametros: Record<string, string | string[] | undefined>
}

export interface FiltrosAgendamentosProps {
  status?: StatusAgendamento
  data?: string
}

export interface CartaoAgendamentoProps {
  agendamento: AgendamentoLista
  /** O admin vê de quem é o pedido; o cliente só vê os próprios. */
  mostrarCliente: boolean
}

export interface SeloStatusProps {
  status: StatusAgendamento
}

export interface PaginacaoProps {
  filtros: FiltrosAgendamentos
  totalPaginas: number
}

export interface ErroAgendamentosProps {
  erro: Error & { digest?: string }
  reset: () => void
}

export interface DetalheAgendamentoScreenProps {
  /** Segmento [id] da rota, ainda sem validar. */
  id: string
  /** Resultado da última ação, vindo de ?aviso= (solicitado, confirmado ou cancelado). */
  aviso?: string
}

export interface AvisoAgendamentoProps {
  aviso?: string
  status: StatusAgendamento
}

export interface ConfirmarAgendamentoFormProps {
  id: number
  mecanicos: PessoaResumo[]
}

export interface CancelarAgendamentoFormProps {
  id: number
  /** Só o admin escreve observação; a do cliente a API não grava. */
  comObservacao: boolean
  /** Texto extra antes do botão, por exemplo avisando que a OS também será cancelada. */
  aviso?: string
}
