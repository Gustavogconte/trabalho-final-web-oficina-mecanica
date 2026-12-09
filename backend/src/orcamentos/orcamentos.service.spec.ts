import { ForbiddenException } from '@nestjs/common';
import type { UsuarioLogado } from '../auth/usuario-atual.decorator';
import { CriarOrcamentoDto } from './dto/criar-orcamento.dto';
import { ResponderOrcamentoDto } from './dto/responder-orcamento.dto';
import { OrcamentosRepository } from './orcamentos.repository';
import { OrcamentosService } from './orcamentos.service';
import {
  DiagnosticoObrigatorioException,
  OrcamentoJaRespondidoException,
  OrcamentoJaCadastradoException,
  OrdemServicoNaoAguardaAprovacaoException,
} from './orcamentos.excecoes';

describe('OrcamentosService', () => {
  let repository: jest.Mocked<
    Pick<
      OrcamentosRepository,
      'buscarOrdemServico' | 'criar' | 'buscarPorId' | 'responder'
    >
  >;
  let service: OrcamentosService;
  const mecanico: UsuarioLogado = {
    id: 4,
    email: 'mecanico@oficina.test',
    papel: 'mecanico',
  };
  const cliente: UsuarioLogado = {
    id: 8,
    email: 'cliente@oficina.test',
    papel: 'cliente',
  };

  beforeEach(() => {
    repository = {
      buscarOrdemServico: jest.fn(),
      criar: jest.fn(),
      buscarPorId: jest.fn(),
      responder: jest.fn(),
    };
    service = new OrcamentosService(
      repository as unknown as OrcamentosRepository,
    );
  });

  it('exige papel de mecânico no próprio método de criação', async () => {
    await expect(
      service.criar(cliente, {} as CriarOrcamentoDto),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(repository.buscarOrdemServico).not.toHaveBeenCalled();
  });

  it('exige papel de cliente no próprio método de resposta', async () => {
    await expect(
      service.responder(5, mecanico, {} as ResponderOrcamentoDto),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(repository.buscarPorId).not.toHaveBeenCalled();
  });

  it('calcula subtotais e total em centavos inteiros no servidor', async () => {
    repository.buscarOrdemServico.mockResolvedValue({
      id: 5,
      mecanicoId: mecanico.id,
      status: 'em_diagnostico',
      diagnosticos: [{}],
      orcamento: null,
    } as never);
    repository.criar.mockResolvedValue({ id: 9 } as never);
    await service.criar(mecanico, {
      ordemServicoId: 5,
      itens: [
        {
          tipo: 'peca',
          descricao: 'Filtro',
          quantidade: 3,
          valorUnitario: 10.1,
        },
        {
          tipo: 'servico',
          descricao: 'Mão de obra',
          quantidade: 1,
          valorUnitario: 25.55,
        },
      ],
    });
    expect(repository.criar).toHaveBeenCalledWith(
      expect.objectContaining({
        valorTotal: 55.85,
        itens: [
          expect.objectContaining({ subtotal: 30.3 }),
          expect.objectContaining({ subtotal: 25.55 }),
        ],
      }),
      'aguardando_aprovacao',
    );
  });

  it('exige diagnóstico para elaborar orçamento', async () => {
    repository.buscarOrdemServico.mockResolvedValue({
      id: 5,
      mecanicoId: mecanico.id,
      status: 'em_diagnostico',
      diagnosticos: [],
      orcamento: null,
    } as never);
    await expect(
      service.criar(mecanico, {
        ordemServicoId: 5,
        itens: [],
      }),
    ).rejects.toBeInstanceOf(DiagnosticoObrigatorioException);
    expect(repository.criar).not.toHaveBeenCalled();
  });

  it('recusa um segundo orçamento para a mesma OS', async () => {
    repository.buscarOrdemServico.mockResolvedValue({
      id: 5,
      mecanicoId: mecanico.id,
      status: 'em_diagnostico',
      diagnosticos: [{}],
      orcamento: { id: 2 },
    } as never);
    await expect(
      service.criar(mecanico, {
        ordemServicoId: 5,
        itens: [],
      }),
    ).rejects.toBeInstanceOf(OrcamentoJaCadastradoException);
    expect(repository.criar).not.toHaveBeenCalled();
  });

  it('converte uma resposta concorrente em conflito de orçamento já respondido', async () => {
    repository.buscarPorId.mockResolvedValue({
      id: 5,
      status: 'pendente',
      ordemServico: {
        mecanicoId: mecanico.id,
        status: 'aguardando_aprovacao',
        veiculo: { clienteId: cliente.id },
      },
    } as never);
    repository.responder.mockResolvedValue(false);
    repository.buscarPorId
      .mockResolvedValueOnce({
        id: 5,
        status: 'pendente',
        ordemServico: {
          mecanicoId: mecanico.id,
          status: 'aguardando_aprovacao',
          veiculo: { clienteId: cliente.id },
        },
      } as never)
      .mockResolvedValueOnce({ id: 5, status: 'aprovado' } as never);

    await expect(
      service.responder(5, cliente, { decisao: 'aprovado' }),
    ).rejects.toBeInstanceOf(OrcamentoJaRespondidoException);
  });

  it('não aprova se a OS deixou de aguardar resposta', async () => {
    repository.buscarPorId.mockResolvedValue({
      id: 5,
      status: 'pendente',
      ordemServico: {
        mecanicoId: mecanico.id,
        status: 'aguardando_aprovacao',
        veiculo: { clienteId: cliente.id },
      },
    } as never);
    repository.responder.mockResolvedValue(false);
    repository.buscarPorId
      .mockResolvedValueOnce({
        id: 5,
        status: 'pendente',
        ordemServico: {
          mecanicoId: mecanico.id,
          status: 'aguardando_aprovacao',
          veiculo: { clienteId: cliente.id },
        },
      } as never)
      .mockResolvedValueOnce({
        id: 5,
        status: 'pendente',
        ordemServico: { status: 'cancelada' },
      } as never);

    await expect(
      service.responder(5, cliente, { decisao: 'aprovado' }),
    ).rejects.toBeInstanceOf(OrdemServicoNaoAguardaAprovacaoException);
  });

  it('recusa uma resposta repetida com conflito', async () => {
    repository.buscarPorId.mockResolvedValue({
      id: 5,
      status: 'aprovado',
      ordemServico: {
        mecanicoId: mecanico.id,
        status: 'aprovada',
        veiculo: { clienteId: cliente.id },
      },
    } as never);
    await expect(
      service.responder(5, cliente, { decisao: 'rejeitado' }),
    ).rejects.toBeInstanceOf(OrcamentoJaRespondidoException);
    expect(repository.responder).not.toHaveBeenCalled();
  });

  it('rejeitar cancela a OS e o agendamento', async () => {
    repository.buscarPorId.mockResolvedValue({
      id: 5,
      status: 'pendente',
      ordemServico: {
        mecanicoId: mecanico.id,
        status: 'aguardando_aprovacao',
        veiculo: { clienteId: cliente.id },
      },
    } as never);
    repository.responder.mockResolvedValue({
      id: 5,
      status: 'rejeitado',
    } as never);
    await service.responder(5, cliente, { decisao: 'rejeitado' });
    expect(repository.responder).toHaveBeenCalledWith(
      expect.objectContaining({ id: 5 }),
      expect.objectContaining({
        status: 'rejeitado',
        respondidoEm: expect.any(Date) as Date,
      }),
      'cancelada',
      'cancelado',
    );
  });
});
