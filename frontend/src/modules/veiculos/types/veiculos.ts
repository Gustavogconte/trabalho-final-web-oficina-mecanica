import type { ReactNode } from "react"
import type { Veiculo } from "@/lib/schemas/veiculos"

// os tipos dos dados vêm dos schemas, assim o TypeScript e o Zod nunca discordam
export type { FiltrosVeiculos, OrdemHistorico, Veiculo, VeiculoForm } from "@/lib/schemas/veiculos"

export interface VeiculosScreenProps {
  /** searchParams da página: busca e pagina. */
  parametros: Record<string, string | string[] | undefined>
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

export interface LinkBotaoProps {
  href: string
  children: ReactNode
}

export interface BuscaVeiculosProps {
  busca?: string
}

export interface CartaoVeiculoProps {
  veiculo: Veiculo
  /** O admin vê de quem é cada veículo. */
  mostrarDono: boolean
}

export interface PaginacaoVeiculosProps {
  busca?: string
  pagina: number
  totalPaginas: number
}

export interface ErroVeiculosProps {
  erro: Error & { digest?: string }
  reset: () => void
}
