import type { UsuarioLogado } from '../auth/usuario-atual.decorator';
import { RelatoriosRepository } from './relatorios.repository';
import { RelatoriosService } from './relatorios.service';

describe('RelatoriosService', () => {
  const admin: UsuarioLogado = { id: 1, email: 'admin@teste', papel: 'admin' };
  const mecanico: UsuarioLogado = {
    id: 7,
    email: 'mec@teste',
    papel: 'mecanico',
  };
  // cada consulta é um jest.fn solto: o teste confere com que argumento foi chamada
  let repository: Record<keyof RelatoriosRepository, jest.Mock>;
  let service: RelatoriosService;

  beforeEach(() => {
    repository = {
      ordensPorStatus: jest
        .fn()
        .mockResolvedValue([{ status: 'concluida', total: '2' }]),
      orcamentosPorStatus: jest.fn().mockResolvedValue([
        { status: 'aprovado', total: 3, valor: 300.1 + 0.2 },
        { status: 'rejeitado', total: 1, valor: 50 },
      ]),
      concluidasDesde: jest.fn().mockResolvedValue(1),
      filaDoMecanico: jest.fn().mockResolvedValue([]),
      agendamentosPorStatus: jest.fn().mockResolvedValue([]),
      contarUsuarios: jest.fn().mockResolvedValue(0),
      contarVeiculos: jest.fn().mockResolvedValue(0),
      desempenhoMecanicos: jest.fn().mockResolvedValue([]),
      listarClientes: jest.fn(),
    };
    service = new RelatoriosService(
      repository as unknown as RelatoriosRepository,
    );
  });

  it('mostra todos os status, com zero nos que não têm registro', async () => {
    const resumo = await service.resumo(admin);
    expect(resumo.ordensPorStatus).toHaveLength(7);
    expect(
      resumo.ordensPorStatus.find((o) => o.status === 'concluida')?.total,
    ).toBe(2);
    expect(
      resumo.ordensPorStatus.find((o) => o.status === 'aberta')?.total,
    ).toBe(0);
  });

  it('calcula a taxa de aprovação sobre os orçamentos respondidos e arredonda o valor', async () => {
    const resumo = await service.resumo(admin);
    expect(resumo.taxaAprovacao).toBe(75);
    expect(resumo.valorAprovado).toBe(300.3);
  });

  it('não calcula taxa quando nenhum orçamento foi respondido', async () => {
    repository.orcamentosPorStatus.mockResolvedValue([
      { status: 'pendente', total: 2, valor: 100 },
    ]);
    const resumo = await service.resumo(admin);
    expect(resumo.taxaAprovacao).toBeNull();
  });

  it('para o mecânico, conta só as OS dele e devolve a fila, sem os números da oficina', async () => {
    const resumo = await service.resumo(mecanico);
    expect(repository.ordensPorStatus).toHaveBeenCalledWith(7);
    expect(repository.orcamentosPorStatus).toHaveBeenCalledWith(7);
    expect(repository.filaDoMecanico).toHaveBeenCalledWith(7);
    expect(repository.desempenhoMecanicos).not.toHaveBeenCalled();
    expect(resumo.escopo).toBe('mecanico');
    expect(resumo).not.toHaveProperty('totais');
  });
});
