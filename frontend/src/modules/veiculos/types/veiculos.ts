import type { ReactNode } from "react"
import type { EstadoAcao } from "@/lib/acoes"
import type { OrdemHistorico, Veiculo, VeiculoForm } from "@/lib/schemas/veiculos"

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
  pagina: number
  totalPaginas: number
  /** Monta o endereço de uma página, por exemplo mantendo a busca. */
  hrefDaPagina: (pagina: number) => string
}

export interface ErroVeiculosProps {
  erro: Error & { digest?: string }
  reset: () => void
}

export interface DetalheVeiculoScreenProps {
  /** Vem da URL como texto. */
  id: string
  /** Resultado da última ação: cadastrado ou editado. */
  aviso?: string
}

export interface FormularioVeiculoProps {
  /** Cadastrar ou editar: a tela escolhe a Server Action. */
  acao: (estado: EstadoAcao, dados: VeiculoForm) => Promise<EstadoAcao>
  valoresIniciais?: VeiculoForm
  rotuloBotao: string
  rotuloEnviando: string
  voltarPara: string
}

export interface RemoverVeiculoProps {
  acao: () => Promise<EstadoAcao>
}

export interface AvisoVeiculoProps {
  aviso?: string
  /** Para o link de pedir agendamento depois do cadastro. */
  idVeiculo?: number
}

export interface HistoricoVeiculoScreenProps {
  /** Vêm da URL como texto. */
  id: string
  pagina?: string
}

export interface OrdemHistoricoProps {
  ordem: OrdemHistorico
}

export interface SeloStatusProps {
  status: string
}
