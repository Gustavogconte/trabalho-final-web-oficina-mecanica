import { Injectable } from '@nestjs/common';
import { STATUS_AGENDAMENTO } from '../agendamentos/agendamento.entity';
import type { UsuarioLogado } from '../auth/usuario-atual.decorator';
import { PaginacaoQueryDto } from '../comum/dto/paginacao-query.dto';
import { montarPagina } from '../comum/paginacao';
import { STATUS_ORCAMENTO } from '../orcamentos/orcamento.entity';
import { STATUS_ORDEM_SERVICO } from '../ordens-servico/ordem-servico.entity';
import {
  LinhaOrcamentos,
  LinhaPorStatus,
  RelatoriosRepository,
} from './relatorios.repository';

// todo status aparece, na ordem do fluxo, mesmo com zero (o GROUP BY só traz os que existem)
function porStatus(
  statusPossiveis: readonly string[],
  linhas: LinhaPorStatus[],
) {
  return statusPossiveis.map((status) => ({
    status,
    total: Number(linhas.find((linha) => linha.status === status)?.total ?? 0),
  }));
}

function valorDe(linhas: LinhaOrcamentos[], status: string) {
  // centavos: a soma de decimais pode vir com resíduo de ponto flutuante
  const valor = Number(linhas.find((l) => l.status === status)?.valor ?? 0);
  return Math.round(valor * 100) / 100;
}

@Injectable()
export class RelatoriosService {
  constructor(private readonly relatoriosRepository: RelatoriosRepository) {}

  // admin vê a oficina inteira; o mecânico vê só as próprias OS e a fila dele
  async resumo(usuario: UsuarioLogado) {
    const mecanicoId = usuario.papel === 'mecanico' ? usuario.id : undefined;
    const agora = new Date();
    const inicioDoMes = new Date(agora.getFullYear(), agora.getMonth(), 1);

    const [ordens, orcamentos, concluidasNoMes] = await Promise.all([
      this.relatoriosRepository.ordensPorStatus(mecanicoId),
      this.relatoriosRepository.orcamentosPorStatus(mecanicoId),
      this.relatoriosRepository.concluidasDesde(inicioDoMes, mecanicoId),
    ]);
    const orcamentosPorStatus = porStatus(STATUS_ORCAMENTO, orcamentos);
    const respondidos = orcamentosPorStatus
      .filter((o) => o.status !== 'pendente')
      .reduce((soma, o) => soma + o.total, 0);
    const aprovados =
      orcamentosPorStatus.find((o) => o.status === 'aprovado')?.total ?? 0;

    const comum = {
      ordensPorStatus: porStatus(STATUS_ORDEM_SERVICO, ordens),
      orcamentosPorStatus,
      valorAprovado: valorDe(orcamentos, 'aprovado'),
      valorPendente: valorDe(orcamentos, 'pendente'),
      // null quando nenhum orçamento foi respondido ainda (evita dividir por zero)
      taxaAprovacao: respondidos
        ? Math.round((aprovados / respondidos) * 100)
        : null,
      concluidasNoMes,
    };

    if (mecanicoId) {
      const fila = await this.relatoriosRepository.filaDoMecanico(mecanicoId);
      return {
        escopo: 'mecanico' as const,
        ...comum,
        fila: fila.map((ordem) => ({
          id: ordem.id,
          status: ordem.status,
          dataHora: ordem.agendamento.dataHora,
          veiculo: {
            marca: ordem.veiculo.marca,
            modelo: ordem.veiculo.modelo,
            placa: ordem.veiculo.placa,
          },
        })),
      };
    }

    const [agendamentos, clientes, mecanicos, veiculos, desempenho] =
      await Promise.all([
        this.relatoriosRepository.agendamentosPorStatus(),
        this.relatoriosRepository.contarUsuarios('cliente'),
        this.relatoriosRepository.contarUsuarios('mecanico'),
        this.relatoriosRepository.contarVeiculos(),
        this.relatoriosRepository.desempenhoMecanicos(),
      ]);
    return {
      escopo: 'oficina' as const,
      ...comum,
      agendamentosPorStatus: porStatus(STATUS_AGENDAMENTO, agendamentos),
      totais: { clientes, mecanicos, veiculos },
      mecanicos: desempenho.map((m) => ({
        id: Number(m.id),
        nome: m.nome,
        total: Number(m.total),
        concluidas: Number(m.concluidas ?? 0),
        emAndamento: Number(m.emAndamento ?? 0),
      })),
    };
  }

  async listarClientes(query: PaginacaoQueryDto) {
    const [linhas, total] = await Promise.all([
      this.relatoriosRepository.listarClientes(query),
      this.relatoriosRepository.contarUsuarios('cliente'),
    ]);
    const itens = linhas.map((cliente) => ({
      ...cliente,
      id: Number(cliente.id),
      veiculos: Number(cliente.veiculos),
      atendimentos: Number(cliente.atendimentos),
      // a consulta crua devolve "AAAA-MM-DD HH:MM:SS" em UTC, sem fuso: vira ISO
      criadoEm: new Date(
        `${cliente.criadoEm.replace(' ', 'T')}Z`,
      ).toISOString(),
    }));
    return montarPagina(itens, total, query);
  }
}
