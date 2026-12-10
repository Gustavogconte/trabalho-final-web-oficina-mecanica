import type { Papel } from "@/lib/schemas/auth"
import type { Atalho, ItemMenu } from "../types/painel"

export const ROTULOS_PAPEL: Record<Papel, string> = {
  cliente: "Cliente",
  mecanico: "Mecânico",
  admin: "Administrador",
}

/** Menu da área logada (seção 11 do contrato). */
const MENU_POR_PAPEL: Record<Papel, ItemMenu[]> = {
  cliente: [
    { rotulo: "Painel", href: "/painel" },
    { rotulo: "Meus veículos", href: "/veiculos" },
    { rotulo: "Agendamentos", href: "/agendamentos" },
    { rotulo: "Orçamentos", href: "/orcamentos" },
    { rotulo: "Ordens de serviço", href: "/ordens-servico" },
  ],
  mecanico: [
    { rotulo: "Painel", href: "/painel" },
    { rotulo: "Ordens de serviço", href: "/ordens-servico" },
    { rotulo: "Orçamentos", href: "/orcamentos" },
    { rotulo: "Meu desempenho", href: "/relatorios" },
  ],
  admin: [
    { rotulo: "Painel", href: "/painel" },
    { rotulo: "Agendamentos", href: "/agendamentos" },
    { rotulo: "Ordens de serviço", href: "/ordens-servico" },
    { rotulo: "Veículos", href: "/veiculos" },
    { rotulo: "Orçamentos", href: "/orcamentos" },
    { rotulo: "Usuários", href: "/usuarios" },
    { rotulo: "Relatórios", href: "/relatorios" },
  ],
}

const ATALHOS_POR_PAPEL: Record<Papel, Atalho[]> = {
  cliente: [
    {
      titulo: "Cadastrar veículo",
      descricao: "Informe marca, modelo, placa e ano de fabricação.",
      href: "/veiculos/novo",
    },
    {
      titulo: "Solicitar agendamento",
      descricao: "Escolha o veículo, a data e descreva o serviço desejado.",
      href: "/agendamentos/novo",
    },
    {
      titulo: "Orçamentos",
      descricao: "Aprove ou rejeite os orçamentos enviados pela oficina.",
      href: "/orcamentos",
    },
    {
      titulo: "Meus veículos",
      descricao: "Consulte seus veículos e o histórico de manutenções.",
      href: "/veiculos",
    },
  ],
  mecanico: [
    {
      titulo: "Minhas ordens de serviço",
      descricao: "Registre diagnósticos e atualize o status de cada OS.",
      href: "/ordens-servico",
    },
    {
      titulo: "Orçamentos",
      descricao: "Acompanhe os orçamentos que você montou.",
      href: "/orcamentos",
    },
     {
      titulo: "Meu desempenho",
      descricao: "Sua fila de trabalho, OS concluídas e orçamentos aprovados.",
      href: "/relatorios",
    },
  ],
  admin: [
    {
      titulo: "Agendamentos solicitados",
      descricao: "Confirme com um mecânico ou cancele cada pedido.",
      href: "/agendamentos?visao=lista&status=solicitado",
    },
    {
      titulo: "Ordens de serviço",
      descricao: "Acompanhe todas as ordens de serviço da oficina.",
      href: "/ordens-servico",
    },
    {
      titulo: "Veículos",
      descricao: "Consulte os veículos cadastrados pelos clientes.",
      href: "/veiculos",
    },
    {
      titulo: "Orçamentos",
      descricao: "Veja os orçamentos e as respostas dos clientes.",
      href: "/orcamentos",
    },
     {
      titulo: "Relatórios",
      descricao: "Números da oficina: atendimentos, orçamentos e equipe.",
      href: "/relatorios",
    },
    {
      titulo: "Usuários",
      descricao: "Cadastre mecânicos e administradores e desative contas.",
      href: "/usuarios",
    },
    {
      titulo: "Clientes",
      descricao: "Contato, veículos e atendimentos de cada cliente.",
      href: "/clientes",
    },
  ],
}

const APRESENTACAO_POR_PAPEL: Record<Papel, string> = {
  cliente: "Cadastre seus veículos, solicite agendamentos e acompanhe orçamentos e manutenções.",
  mecanico:
    "Acompanhe as ordens de serviço sob sua responsabilidade, registre diagnósticos e monte orçamentos.",
  admin: "Gerencie os agendamentos da oficina e acompanhe ordens de serviço, veículos e orçamentos.",
}

export function itensDoMenu(papel: Papel): ItemMenu[] {
  return MENU_POR_PAPEL[papel]
}

export function atalhosDoPainel(papel: Papel): Atalho[] {
  return ATALHOS_POR_PAPEL[papel]
}

export function apresentacaoDoPapel(papel: Papel): string {
  return APRESENTACAO_POR_PAPEL[papel]
}

/** O item fica marcado na própria rota e nas rotas filhas (/veiculos/3 marca Veículos). */
export function linkAtivo(caminhoAtual: string, href: string): boolean {
  return caminhoAtual === href || caminhoAtual.startsWith(`${href}/`)
}
