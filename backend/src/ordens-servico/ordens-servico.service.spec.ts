import { ForbiddenException } from '@nestjs/common';
import type { UsuarioLogado } from '../auth/usuario-atual.decorator';
import type { Diagnostico } from './diagnostico.entity';
import type { CriarDiagnosticoDto } from './dto/criar-diagnostico.dto';
import type { OrdemServico } from './ordem-servico.entity';
import {
  DiagnosticoForaDeHoraException,
  FotoInvalidaException,
  OrcamentoNaoAprovadoException,
  OrdemServicoNaoEncontradaException,
  TransicaoStatusInvalidaException,
} from './ordens-servico.excecoes';
import { OrdensServicoRepository } from './ordens-servico.repository';
import { OrdensServicoService } from './ordens-servico.service';

describe('OrdensServicoService', () => {
  let repository: jest.Mocked<
    Pick<
      OrdensServicoRepository,
      'buscarPorId' | 'registrarDiagnostico' | 'mudarStatus'
    >
  >;
  let service: OrdensServicoService;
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
  const ordem = (valores: Partial<OrdemServico> = {}) =>
    ({
      id: 12,
      mecanicoId: mecanico.id,
      // o repository traz o dono junto (relations: veiculo.cliente)
      veiculo: {
        clienteId: cliente.id,
        cliente: { id: cliente.id, nome: 'João Cliente' },
      },
      status: 'aberta',
      orcamento: null,
      ...valores,
    }) as OrdemServico;

  beforeEach(() => {
    repository = {
      buscarPorId: jest.fn(),
      registrarDiagnostico: jest.fn(),
      mudarStatus: jest.fn(),
    };
    service = new OrdensServicoService(
      repository as unknown as OrdensServicoRepository,
    );
  });

  it('exige papel de mecânico no próprio método de registrar diagnóstico', async () => {
    await expect(
      service.registrarDiagnostico(12, cliente, {} as CriarDiagnosticoDto),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(repository.buscarPorId).not.toHaveBeenCalled();
  });

  it('recusa diagnóstico quando a OS já não está em uma etapa permitida', async () => {
    repository.buscarPorId.mockResolvedValue(
      ordem({ status: 'aguardando_aprovacao' }),
    );
    await expect(
      service.registrarDiagnostico(12, mecanico, {
        descricao: 'Falha no motor',
      } as CriarDiagnosticoDto),
    ).rejects.toBeInstanceOf(DiagnosticoForaDeHoraException);
    expect(repository.registrarDiagnostico).not.toHaveBeenCalled();
  });

  it('oculta uma OS atribuída a outro mecânico com 404', async () => {
    repository.buscarPorId.mockResolvedValue(ordem({ mecanicoId: 99 }));
    await expect(
      service.registrarDiagnostico(12, mecanico, {
        descricao: 'Falha no motor',
      } as CriarDiagnosticoDto),
    ).rejects.toBeInstanceOf(OrdemServicoNaoEncontradaException);
    expect(repository.registrarDiagnostico).not.toHaveBeenCalled();
  });

  it('recusa foto que não é imagem, mesmo com extensão de imagem', async () => {
    repository.buscarPorId.mockResolvedValue(ordem());
    const falsa = Buffer.from('<script>alert(1)</script>');
    await expect(
      service.registrarDiagnostico(
        12,
        mecanico,
        { descricao: 'Falha no motor' } as CriarDiagnosticoDto,
        [{ buffer: falsa, size: falsa.length }],
      ),
    ).rejects.toBeInstanceOf(FotoInvalidaException);
    expect(repository.registrarDiagnostico).not.toHaveBeenCalled();
  });

  it('grava a foto com o tipo lido dos bytes e não devolve os bytes', async () => {
    repository.buscarPorId.mockResolvedValue(ordem());
    const png = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0,
    ]);
    repository.registrarDiagnostico.mockResolvedValue({
      id: 3,
      fotos: [{ id: 7, tipo: 'image/png', dados: png }],
    } as unknown as Diagnostico);

    const resposta = await service.registrarDiagnostico(
      12,
      mecanico,
      { descricao: 'Falha no motor' } as CriarDiagnosticoDto,
      [{ buffer: png, size: png.length }],
    );

    expect(repository.registrarDiagnostico).toHaveBeenCalledWith(
      12,
      expect.objectContaining({ fotos: [{ tipo: 'image/png', dados: png }] }),
      'em_diagnostico',
    );
    expect(resposta.fotos).toEqual([{ id: 7 }]);
  });

  it('valida a transição antes da regra do orçamento aprovado', async () => {
    repository.buscarPorId.mockResolvedValue(ordem());
    await expect(
      service.mudarStatus(12, mecanico, {
        status: 'em_execucao',
      }),
    ).rejects.toBeInstanceOf(TransicaoStatusInvalidaException);
    expect(repository.mudarStatus).not.toHaveBeenCalled();
  });

  it('exige orçamento aprovado quando a origem permite iniciar execução', async () => {
    repository.buscarPorId.mockResolvedValue(
      ordem({ status: 'aprovada', orcamento: { status: 'pendente' } } as never),
    );
    await expect(
      service.mudarStatus(12, mecanico, {
        status: 'em_execucao',
      }),
    ).rejects.toBeInstanceOf(OrcamentoNaoAprovadoException);
    expect(repository.mudarStatus).not.toHaveBeenCalled();
  });

  it('não conclui a OS se a atualização condicional perdeu a corrida', async () => {
    repository.buscarPorId.mockResolvedValue(ordem({ status: 'em_execucao' }));
    repository.mudarStatus.mockResolvedValue(false);
    await expect(
      service.mudarStatus(12, mecanico, {
        status: 'concluida',
      }),
    ).rejects.toBeInstanceOf(TransicaoStatusInvalidaException);
    expect(repository.mudarStatus).toHaveBeenCalledWith(
      expect.objectContaining({ id: 12 }),
      expect.objectContaining({
        status: 'concluida',
        concluidaEm: expect.any(Date) as Date,
      }),
      'concluido',
      ['em_execucao'],
    );
  });

  it('conclui a OS e atualiza o agendamento na mesma operação', async () => {
    repository.buscarPorId.mockResolvedValue(
      ordem({
        status: 'em_execucao',
        mecanico: { id: 4, nome: 'Mecânico' },
      } as never),
    );
    repository.mudarStatus.mockResolvedValue(true);
    await service.mudarStatus(12, mecanico, { status: 'concluida' });
    expect(repository.mudarStatus).toHaveBeenCalledWith(
      expect.objectContaining({ id: 12 }),
      expect.objectContaining({
        status: 'concluida',
        concluidaEm: expect.any(Date) as Date,
      }),
      'concluido',
      ['em_execucao'],
    );
  });
});
