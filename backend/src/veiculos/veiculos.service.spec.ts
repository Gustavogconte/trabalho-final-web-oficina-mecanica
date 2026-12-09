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
    if (erro instanceof HttpException) {
      return erro;
    }
    throw new Error(
      `a promessa deveria falhar com HttpException, mas falhou com: ${String(erro)}`,
    );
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

const novoVeiculo: CriarVeiculoDto = {
  marca: 'Volkswagen',
  modelo: 'Gol',
  placa: 'XYZ9A87',
  anoFabricacao: 2020,
};

// a OS só com os campos que o histórico usa
type OrdemFalsa = {
  id: number;
  veiculoId: number;
  mecanico: { id: number; nome: string; email: string; telefone: string };
};

function ordem(id: number, veiculoId: number): OrdemFalsa {
  return {
    id,
    veiculoId,
    mecanico: {
      id: 5,
      nome: 'Carlos',
      email: 'carlos@email.com',
      telefone: '41988887777',
    },
  };
}

describe('VeiculosService', () => {
  let service: VeiculosService;
  // a "tabela" de veículos do repositório falso, com os removidos junto
  let veiculos: Veiculo[];
  // a "tabela" de OS do repositório falso
  let ordens: OrdemFalsa[];
  let repositorioVeiculos: ReturnType<typeof criarRepositorioVeiculos>;
  let repositorioAgendamentos: ReturnType<typeof criarRepositorioAgendamentos>;
  let repositorioOrdensServico: ReturnType<
    typeof criarRepositorioOrdensServico
  >;

  // repositórios do TypeORM falsos: guardam tudo em memória, sem banco
  function criarRepositorioVeiculos() {
    return {
      // como no TypeORM, o removido só aparece com withDeleted, e a busca
      // devolve uma cópia: só o save grava na "tabela"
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
          return Promise.resolve(veiculo ? { ...veiculo } : null);
        },
      ),
      findOneBy: jest.fn((where: { id?: number; placa?: string }) => {
        const encontrado = veiculos.find(
          (v) =>
            (where.id === undefined || v.id === where.id) &&
            (where.placa === undefined || v.placa === where.placa) &&
            !v.removidoEm,
        );
        return Promise.resolve(encontrado ? { ...encontrado } : null);
      }),
      create: jest.fn((dados: Partial<Veiculo>) => ({ ...dados }) as Veiculo),
      save: jest.fn((dados: Veiculo) => {
        const gravado = { ...dados, id: dados.id ?? veiculos.length + 1 };
        const indice = veiculos.findIndex((v) => v.id === gravado.id);
        if (indice >= 0) {
          veiculos[indice] = gravado;
        } else {
          veiculos.push(gravado);
        }
        return Promise.resolve({ ...gravado });
      }),
      merge: jest.fn((veiculo: Veiculo, dados: Partial<Veiculo>) =>
        Object.assign(veiculo, dados),
      ),
      // como no TypeORM, o soft delete só preenche removidoEm
      softDelete: jest.fn((id: number) => {
        const veiculo = veiculos.find((v) => v.id === id && !v.removidoEm);
        if (veiculo) {
          veiculo.removidoEm = new Date();
        }
        return Promise.resolve({ affected: veiculo ? 1 : 0 });
      }),
    };
  }

  function criarRepositorioAgendamentos() {
    return {
      countBy: jest.fn(() => Promise.resolve(0)),
    };
  }

  function criarRepositorioOrdensServico() {
    return {
      countBy: jest.fn(() => Promise.resolve(0)),
      // filtra pelo veículo e recorta a página, como o findAndCount do TypeORM
      findAndCount: jest.fn(
        (opcoes: {
          where: { veiculoId: number };
          skip: number;
          take: number;
        }): Promise<[OrdemFalsa[], number]> => {
          const doVeiculo = ordens.filter(
            (o) => o.veiculoId === opcoes.where.veiculoId,
          );
          return Promise.resolve([
            doVeiculo.slice(opcoes.skip, opcoes.skip + opcoes.take),
            doVeiculo.length,
          ]);
        },
      ),
    };
  }

  function veiculo(dados: Partial<Veiculo>) {
    return {
      marca: 'Fiat',
      modelo: 'Argo',
      anoFabricacao: 2022,
      removidoEm: null,
      ...dados,
    } as Veiculo;
  }

  beforeEach(async () => {
    veiculos = [
      veiculo({ id: 1, placa: 'ABC1D23', clienteId: dono.id }),
      veiculo({
        id: 2,
        placa: 'DEF4567',
        modelo: 'Mobi',
        clienteId: outroCliente.id,
      }),
      veiculo({
        id: 3,
        placa: 'REM1234',
        clienteId: dono.id,
        removidoEm: new Date('2026-11-01T10:00:00Z'),
      }),
    ];
    ordens = [];
    // fakes novos a cada teste, sem estado nem mock pendente do anterior
    repositorioVeiculos = criarRepositorioVeiculos();
    repositorioAgendamentos = criarRepositorioAgendamentos();
    repositorioOrdensServico = criarRepositorioOrdensServico();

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
      expect(veiculos[3]).toMatchObject({ ...novoVeiculo, clienteId: dono.id });
    });
  });

  describe('buscar', () => {
    it('o dono consulta o próprio veículo', async () => {
      const encontrado = await service.buscar(1, dono);

      expect(encontrado).toMatchObject({
        id: 1,
        placa: 'ABC1D23',
        modelo: 'Argo',
        clienteId: dono.id,
      });
    });

    it('responde 404 para o veículo de outro cliente', async () => {
      const erro = await capturarErro(service.buscar(2, dono));

      expect(erro).toBeInstanceOf(VeiculoNaoEncontradoException);
      expect(erro.getStatus()).toBe(404);
    });

    it('responde 404 para o veículo removido', async () => {
      const erro = await capturarErro(service.buscar(3, dono));

      expect(erro).toBeInstanceOf(VeiculoNaoEncontradoException);
      expect(erro.getStatus()).toBe(404);
    });

    it('o admin consulta o veículo de qualquer cliente', async () => {
      const encontrado = await service.buscar(2, admin);

      expect(encontrado).toMatchObject({
        id: 2,
        placa: 'DEF4567',
        modelo: 'Mobi',
        clienteId: outroCliente.id,
      });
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
      expect(veiculos[1].modelo).toBe('Mobi');
    });

    it('recusa com 409 a placa de outro veículo ativo', async () => {
      const erro = await capturarErro(
        service.atualizar(1, dono, { placa: 'DEF4567' }),
      );

      expect(erro).toBeInstanceOf(PlacaJaCadastradaException);
      expect(erro.getStatus()).toBe(409);
      expect(repositorioVeiculos.save).not.toHaveBeenCalled();
      expect(veiculos[0].placa).toBe('ABC1D23');
    });

    it('recusa com 409 a placa de um veículo removido', async () => {
      const erro = await capturarErro(
        service.atualizar(1, dono, { placa: 'REM1234' }),
      );

      expect(erro).toBeInstanceOf(PlacaJaCadastradaException);
      expect(erro.getStatus()).toBe(409);
      expect(repositorioVeiculos.save).not.toHaveBeenCalled();
      expect(veiculos[0].placa).toBe('ABC1D23');
    });

    it('o dono edita o próprio veículo mantendo a mesma placa', async () => {
      const atualizado = await service.atualizar(1, dono, {
        placa: 'ABC1D23',
        modelo: 'Cronos',
      });

      expect(atualizado).toMatchObject({ placa: 'ABC1D23', modelo: 'Cronos' });
      expect(repositorioVeiculos.save).toHaveBeenCalledTimes(1);
      // a mudança chegou à "tabela", e não só à cópia devolvida pela busca
      expect(veiculos[0]).toMatchObject({
        id: 1,
        placa: 'ABC1D23',
        modelo: 'Cronos',
      });
      await expect(service.buscar(1, dono)).resolves.toMatchObject({
        modelo: 'Cronos',
      });
    });
  });

  describe('remover', () => {
    it('responde 404 para o veículo de outro cliente e não remove', async () => {
      const erro = await capturarErro(service.remover(2, dono));

      expect(erro).toBeInstanceOf(VeiculoNaoEncontradoException);
      expect(erro.getStatus()).toBe(404);
      expect(repositorioVeiculos.softDelete).not.toHaveBeenCalled();
      expect(veiculos[1].removidoEm).toBeNull();
    });

    it('recusa com 409 o veículo com agendamento ativo', async () => {
      repositorioAgendamentos.countBy.mockResolvedValue(1);

      const erro = await capturarErro(service.remover(1, dono));

      expect(erro).toBeInstanceOf(VeiculoEmAtendimentoException);
      expect(erro.getStatus()).toBe(409);
      expect(repositorioAgendamentos.countBy).toHaveBeenCalledWith({
        veiculoId: 1,
        status: In(['solicitado', 'confirmado']),
      });
      expect(repositorioVeiculos.softDelete).not.toHaveBeenCalled();
      expect(veiculos[0].removidoEm).toBeNull();
    });

    it('recusa com 409 o veículo com OS em andamento', async () => {
      repositorioOrdensServico.countBy.mockResolvedValue(1);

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
      expect(veiculos[0].removidoEm).toBeNull();
    });

    it('sem pendências, remove com soft delete e o veículo passa a responder 404', async () => {
      await service.remover(1, dono);

      expect(repositorioVeiculos.softDelete).toHaveBeenCalledTimes(1);
      expect(repositorioVeiculos.softDelete).toHaveBeenCalledWith(1);
      // a linha continua na "tabela", só com removidoEm preenchido
      expect(veiculos[0].removidoEm).toBeInstanceOf(Date);
      const erro = await capturarErro(service.buscar(1, dono));
      expect(erro).toBeInstanceOf(VeiculoNaoEncontradoException);
      expect(erro.getStatus()).toBe(404);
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
      ordens = [ordem(7, 1)];

      const pagina = await service.historico(1, dono, {
        pagina: 1,
        limite: 10,
      });

      expect(pagina.itens).toHaveLength(1);
      expect(pagina.itens[0]).toMatchObject({ id: 7, veiculoId: 1 });
      expect(pagina.itens[0].mecanico).toEqual({ id: 5, nome: 'Carlos' });
      expect(pagina.meta).toEqual({
        total: 1,
        pagina: 1,
        limite: 10,
        totalPaginas: 1,
      });
    });

    it('busca só as OS do veículo, com skip e take da página pedida', async () => {
      // 25 OS do veículo 1 e 2 de outro veículo, que não podem aparecer
      ordens = [
        ...Array.from({ length: 25 }, (_, i) => ordem(i + 1, 1)),
        ordem(26, 2),
        ordem(27, 2),
      ];

      const pagina = await service.historico(1, dono, {
        pagina: 2,
        limite: 10,
      });

      expect(repositorioOrdensServico.findAndCount).toHaveBeenCalledTimes(1);
      expect(repositorioOrdensServico.findAndCount).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { veiculoId: 1 },
          skip: 10,
          take: 10,
        }),
      );
      expect(pagina.itens).toHaveLength(10);
      expect(pagina.itens.every((item) => item.veiculoId === 1)).toBe(true);
      expect(pagina.meta).toEqual({
        total: 25,
        pagina: 2,
        limite: 10,
        totalPaginas: 3,
      });
    });
  });
});

// a normalização da placa mora no @Transform do DTO, e não no service
describe('CriarVeiculoDto e AtualizarVeiculoDto', () => {
  it('a transformação do CriarVeiculoDto deixa a placa em maiúsculas e sem hífen, e o DTO valida', async () => {
    const dto = plainToInstance(CriarVeiculoDto, {
      ...novoVeiculo,
      placa: ' xyz-9a87 ',
    });

    expect(dto.placa).toBe('XYZ9A87');
    await expect(validate(dto)).resolves.toHaveLength(0);
  });

  it('a transformação do AtualizarVeiculoDto também normaliza a placa, e o DTO valida', async () => {
    const dto = plainToInstance(AtualizarVeiculoDto, { placa: 'abc-1234' });

    expect(dto.placa).toBe('ABC1234');
    await expect(validate(dto)).resolves.toHaveLength(0);
  });
});
