import type { ComponentProps, ReactNode } from "react"
import type { UseFormRegisterReturn } from "react-hook-form"
import type { VeiculoResumo } from "@/lib/schemas/agendamentos"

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
