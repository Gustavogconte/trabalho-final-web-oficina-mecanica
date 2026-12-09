import { HttpException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { In } from 'typeorm';
import { Agendamento } from '../agendamentos/agendamento.entity';
import type { UsuarioLogado } from '../auth/usuario-atual.decorator';
import { OrdemServico } from '../ordens-servico/ordem-servico.entity';
import { AtualizarVeiculoDto } from './dto/atualizar-veiculo.dto';
import { CriarVeiculoDto } from './dto/criar-veiculo.dto';
import { Veiculo } from './veiculo.entity';
import {
  PlacaJaCadastradaException,
  VeiculoEmAtendimentoException,
  VeiculoNaoEncontradoException,
} from './veiculos.excecoes';
import { VeiculosRepository } from './veiculos.repository';
import { VeiculosService } from './veiculos.service';

// devolve o erro da promessa, para conferir a classe e o status
async function capturarErro(promessa: Promise<unknown>) {
  try {
    await promessa;
  } catch (erro) {
    return erro as HttpException;
  }
  throw new Error('a promessa deveria ter falhado');
}

const dono: UsuarioLogado = { id: 1, email: 'ana@email.com', papel: 'cliente' };
const outroCliente: UsuarioLogado = {
  id: 2,
  email: 'bruno@email.com',
  papel: 'cliente',
};
const admin: UsuarioLogado = {
  id: 3,
  email: 'admin@email.com',
  papel: 'admin',
};

describe('VeiculosService', () => {
  let service: VeiculosService;
  // a "tabela" de veículos do repositório falso, com os removidos junto
  let veiculos: Veiculo[];

  // repositórios do TypeORM falsos: guardam tudo em memória, sem banco
  const repositorioVeiculos = {
    // como no TypeORM, o removido só aparece com withDeleted
    findOne: jest.fn(
      (opcoes: {
        where: { id?: number; placa?: string };
        withDeleted?: boolean;
      }) => {
        const veiculo = veiculos.find(
          (v) =>
            (opcoes.where.id === undefined || v.id === opcoes.where.id) &&
            (opcoes.where.placa === undefined ||
              v.placa === opcoes.where.placa) &&
            (opcoes.withDeleted || !v.removidoEm),
        );
        return Promise.resolve(veiculo ?? null);
      },
    ),
    create: jest.fn((dados: Partial<Veiculo>) => ({ ...dados }) as Veiculo),
    save: jest.fn((veiculo: Veiculo) => {
      if (!veiculo.id) {
        veiculo.id = veiculos.length + 1;
        veiculos.push(veiculo);
      }
      return Promise.resolve(veiculo);
    }),
    merge: jest.fn((veiculo: Veiculo, dados: Partial<Veiculo>) =>
      Object.assign(veiculo, dados),
    ),
    softDelete: jest.fn(() => Promise.resolve({ affected: 1 })),
  };
  const repositorioAgendamentos = {
    countBy: jest.fn(() => Promise.resolve(0)),
  };
  const repositorioOrdensServico = {
    countBy: jest.fn(() => Promise.resolve(0)),
    findAndCount: jest.fn((): Promise<[unknown[], number]> =>
      Promise.resolve([[], 0]),
    ),
  };

  function veiculo(dados: Partial<Veiculo>) {
    return {
      marca: 'Fiat',
      modelo: 'Argo',
      anoFabricacao: 2022,
      removidoEm: null,
      ...dados,
    } as Veiculo;
  }

  const novoVeiculo: CriarVeiculoDto = {
    marca: 'Volkswagen',
    modelo: 'Gol',
    placa: 'XYZ9A87',
    anoFabricacao: 2020,
  };

  beforeEach(async () => {
    veiculos = [
      veiculo({ id: 1, placa: 'ABC1D23', clienteId: dono.id }),
      veiculo({ id: 2, placa: 'DEF4567', clienteId: outroCliente.id }),
      veiculo({
        id: 3,
        placa: 'REM1234',
        clienteId: dono.id,
        removidoEm: new Date('2026-11-01T10:00:00Z'),
      }),
    ];
    jest.clearAllMocks();

    const modulo = await Test.createTestingModule({
      providers: [
        VeiculosService,
        VeiculosRepository,
        { provide: getRepositoryToken(Veiculo), useValue: repositorioVeiculos },
        {
          provide: getRepositoryToken(Agendamento),
          useValue: repositorioAgendamentos,
        },
        {
          provide: getRepositoryToken(OrdemServico),
          useValue: repositorioOrdensServico,
        },
      ],
    }).compile();

    service = modulo.get(VeiculosService);
  });

  describe('criar', () => {
    it('recusa placa já cadastrada com 409 (PlacaJaCadastradaException)', async () => {
      const erro = await capturarErro(
        service.criar(dono, { ...novoVeiculo, placa: 'DEF4567' }),
      );

      expect(erro).toBeInstanceOf(PlacaJaCadastradaException);
      expect(erro.getStatus()).toBe(409);
      expect(repositorioVeiculos.save).not.toHaveBeenCalled();
    });

    it('recusa com 409 a placa de um veículo removido', async () => {
      const erro = await capturarErro(
        service.criar(dono, { ...novoVeiculo, placa: 'REM1234' }),
      );

      expect(erro).toBeInstanceOf(PlacaJaCadastradaException);
      expect(erro.getStatus()).toBe(409);
      expect(repositorioVeiculos.save).not.toHaveBeenCalled();
    });

    it('grava o veículo no nome do cliente logado', async () => {
      const criado = await service.criar(dono, novoVeiculo);

      expect(criado).toMatchObject({ ...novoVeiculo, clienteId: dono.id });
      expect(veiculos).toHaveLength(4);
    });
  });

  describe('normalização da placa', () => {
    it('o cadastro grava a placa em maiúsculas e sem hífen', async () => {
      const dto = plainToInstance(CriarVeiculoDto, {
        ...novoVeiculo,
        placa: ' xyz-9a87 ',
      });

      expect(dto.placa).toBe('XYZ9A87');
      await expect(validate(dto)).resolves.toHaveLength(0);
    });

    it('a edição também normaliza a placa', () => {
      const dto = plainToInstance(AtualizarVeiculoDto, { placa: 'abc-1234' });

      expect(dto.placa).toBe('ABC1234');
    });
  });

  describe('buscar', () => {
    it('o dono consulta o próprio veículo', async () => {
      const encontrado = await service.buscar(1, dono);

      expect(encontrado.id).toBe(1);
    });

    it('responde 404 para o veículo de outro cliente', async () => {
      const erro = await capturarErro(service.buscar(2, dono));

      expect(erro).toBeInstanceOf(VeiculoNaoEncontradoException);
      expect(erro.getStatus()).toBe(404);
    });

    it('responde 404 para o veículo removido', async () => {
      const erro = await capturarErro(service.buscar(3, dono));

      expect(erro).toBeInstanceOf(VeiculoNaoEncontradoException);
    });

    it('o admin consulta o veículo de qualquer cliente', async () => {
      const encontrado = await service.buscar(2, admin);

      expect(encontrado.clienteId).toBe(outroCliente.id);
    });
  });

  describe('atualizar', () => {
    it('responde 404 para o veículo de outro cliente e não grava nada', async () => {
      const erro = await capturarErro(
        service.atualizar(2, dono, { modelo: 'Polo' }),
      );

      expect(erro).toBeInstanceOf(VeiculoNaoEncontradoException);
      expect(erro.getStatus()).toBe(404);
      expect(repositorioVeiculos.save).not.toHaveBeenCalled();
      expect(veiculos[1].modelo).toBe('Argo');
    });

    it('recusa com 409 a placa de outro veículo, inclusive de um removido', async () => {
      const ativa = await capturarErro(
        service.atualizar(1, dono, { placa: 'DEF4567' }),
      );
      const removida = await capturarErro(
        service.atualizar(1, dono, { placa: 'REM1234' }),
      );

      expect(ativa).toBeInstanceOf(PlacaJaCadastradaException);
      expect(removida).toBeInstanceOf(PlacaJaCadastradaException);
      expect(removida.getStatus()).toBe(409);
      expect(repositorioVeiculos.save).not.toHaveBeenCalled();
    });

    it('o dono edita o próprio veículo mantendo a mesma placa', async () => {
      const atualizado = await service.atualizar(1, dono, {
        placa: 'ABC1D23',
        modelo: 'Cronos',
      });

      expect(atualizado).toMatchObject({ placa: 'ABC1D23', modelo: 'Cronos' });
    });
  });

  describe('remover', () => {
    it('responde 404 para o veículo de outro cliente e não remove', async () => {
      const erro = await capturarErro(service.remover(2, dono));

      expect(erro).toBeInstanceOf(VeiculoNaoEncontradoException);
      expect(erro.getStatus()).toBe(404);
      expect(repositorioVeiculos.softDelete).not.toHaveBeenCalled();
    });

    it('recusa com 409 o veículo com agendamento ativo', async () => {
      repositorioAgendamentos.countBy.mockResolvedValueOnce(1);

      const erro = await capturarErro(service.remover(1, dono));

      expect(erro).toBeInstanceOf(VeiculoEmAtendimentoException);
      expect(erro.getStatus()).toBe(409);
      expect(repositorioAgendamentos.countBy).toHaveBeenCalledWith({
        veiculoId: 1,
        status: In(['solicitado', 'confirmado']),
      });
      expect(repositorioVeiculos.softDelete).not.toHaveBeenCalled();
    });

    it('recusa com 409 o veículo com OS em andamento', async () => {
      repositorioOrdensServico.countBy.mockResolvedValueOnce(1);

      const erro = await capturarErro(service.remover(1, dono));

      expect(erro).toBeInstanceOf(VeiculoEmAtendimentoException);
      expect(erro.getStatus()).toBe(409);
      expect(repositorioOrdensServico.countBy).toHaveBeenCalledWith({
        veiculoId: 1,
        status: In([
          'aberta',
          'em_diagnostico',
          'aguardando_aprovacao',
          'aprovada',
          'em_execucao',
        ]),
      });
      expect(repositorioVeiculos.softDelete).not.toHaveBeenCalled();
    });

    it('sem pendências, remove com soft delete', async () => {
      await service.remover(1, dono);

      expect(repositorioVeiculos.softDelete).toHaveBeenCalledTimes(1);
      expect(repositorioVeiculos.softDelete).toHaveBeenCalledWith(1);
    });
  });

  describe('historico', () => {
    it('responde 404 para o histórico do veículo de outro cliente', async () => {
      const erro = await capturarErro(
        service.historico(2, dono, { pagina: 1, limite: 10 }),
      );

      expect(erro).toBeInstanceOf(VeiculoNaoEncontradoException);
      expect(erro.getStatus()).toBe(404);
      expect(repositorioOrdensServico.findAndCount).not.toHaveBeenCalled();
    });

    it('o dono consulta o histórico e o mecânico vem só com id e nome', async () => {
      repositorioOrdensServico.findAndCount.mockResolvedValueOnce([
        [
          {
            id: 7,
            veiculoId: 1,
            mecanico: {
              id: 5,
              nome: 'Carlos',
              email: 'carlos@email.com',
              telefone: '41988887777',
            },
          },
        ],
        1,
      ]);

      const pagina = await service.historico(1, dono, {
        pagina: 1,
        limite: 10,
      });

      expect(pagina.itens[0].mecanico).toEqual({ id: 5, nome: 'Carlos' });
      expect(pagina.meta).toEqual({
        total: 1,
        pagina: 1,
        limite: 10,
        totalPaginas: 1,
      });
    });
  });
});
