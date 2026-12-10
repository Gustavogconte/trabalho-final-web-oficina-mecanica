import { HttpException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { UsuarioLogado } from '../auth/usuario-atual.decorator';
import { OrdemServico } from '../ordens-servico/ordem-servico.entity';
import { Usuario } from '../usuarios/usuario.entity';
import { Veiculo } from '../veiculos/veiculo.entity';
import { Agendamento } from './agendamento.entity';
import {
  AgendamentoAtivoException,
  ConfirmacaoSomenteAdminException,
  DataNoPassadoException,
  MecanicoObrigatorioException,
  VeiculoNaoEncontradoException,
} from './agendamentos.excecoes';
import { AgendamentosRepository } from './agendamentos.repository';
import { AgendamentosService } from './agendamentos.service';
import { CriarAgendamentoDto } from './dto/criar-agendamento.dto';

const UM_DIA = 24 * 60 * 60 * 1000;

const joao: UsuarioLogado = { id: 1, email: 'joao@teste', papel: 'cliente' };
const maria: UsuarioLogado = { id: 2, email: 'maria@teste', papel: 'cliente' };
const admin: UsuarioLogado = { id: 3, email: 'admin@teste', papel: 'admin' };
const ID_MECANICO = 4;

// guarda os dados em listas na memória no lugar do banco,
// com os mesmos métodos do repositório que o service usa
class AgendamentosRepositoryFalso {
  veiculos = [
    Object.assign(new Veiculo(), { id: 10, clienteId: joao.id }),
    Object.assign(new Veiculo(), { id: 20, clienteId: maria.id }),
  ];
  mecanicos = [Object.assign(new Usuario(), { id: ID_MECANICO })];
  agendamentos: Agendamento[] = [];
  ordensServico: OrdemServico[] = [];

  // guarda os filtros recebidos para o teste conferir o período calculado
  filtrosDaLista: unknown;
  listar(filtros: unknown) {
    this.filtrosDaLista = filtros;
    return Promise.resolve([[], 0]);
  }

  buscarVeiculo(id: number) {
    return Promise.resolve(this.veiculos.find((v) => v.id === id) ?? null);
  }

  existeAtivoDoVeiculo(veiculoId: number) {
    return Promise.resolve(
      this.agendamentos.some(
        (a) =>
          a.veiculoId === veiculoId &&
          (a.status === 'solicitado' || a.status === 'confirmado'),
      ),
    );
  }

  // o status e a observação começam com os valores padrão das colunas
  criar(dados: Partial<Agendamento>) {
    const agendamento = Object.assign(new Agendamento(), dados, {
      id: this.agendamentos.length + 1,
      status: 'solicitado',
      observacao: null,
    });
    this.agendamentos.push(agendamento);
    return Promise.resolve({ ...agendamento });
  }

  // devolve uma cópia com a OS junto, como a relação do TypeORM
  buscarPorId(id: number) {
    const agendamento = this.agendamentos.find((a) => a.id === id);
    if (!agendamento) {
      return Promise.resolve(null);
    }
    const copia = Object.assign(new Agendamento(), agendamento);
    const ordemServico = this.ordensServico.find((o) => o.agendamentoId === id);
    if (ordemServico) {
      copia.ordemServico = ordemServico;
    }
    return Promise.resolve(copia);
  }

  buscarMecanico(id: number) {
    return Promise.resolve(this.mecanicos.find((m) => m.id === id) ?? null);
  }

  confirmar(agendamento: Agendamento, mecanicoId: number, observacao?: string) {
    const salvo = this.agendamentos.find((a) => a.id === agendamento.id)!;
    salvo.status = 'confirmado';
    salvo.observacao = observacao ?? salvo.observacao;
    this.ordensServico.push(
      Object.assign(new OrdemServico(), {
        id: this.ordensServico.length + 1,
        agendamentoId: agendamento.id,
        veiculoId: agendamento.veiculoId,
        mecanicoId,
        status: 'aberta',
      }),
    );
    return Promise.resolve();
  }
}

// espera que a chamada falhe e devolve a exceção, para conferir tipo e status HTTP
async function capturarErro(chamada: Promise<unknown>) {
  try {
    await chamada;
  } catch (erro) {
    if (erro instanceof HttpException) {
      return erro;
    }
    throw erro;
  }
  throw new Error('A chamada deveria ter falhado');
}

function pedido(dados: Partial<CriarAgendamentoDto> = {}): CriarAgendamentoDto {
  return {
    veiculoId: 10,
    dataHora: new Date(Date.now() + 2 * UM_DIA).toISOString(),
    tipo: 'reparacao',
    descricao: 'Barulho na suspensão',
    ...dados,
  };
}

describe('AgendamentosService', () => {
  let service: AgendamentosService;
  let repositorio: AgendamentosRepositoryFalso;

  beforeEach(async () => {
    repositorio = new AgendamentosRepositoryFalso();
    const modulo = await Test.createTestingModule({
      providers: [
        AgendamentosService,
        { provide: AgendamentosRepository, useValue: repositorio },
      ],
    }).compile();
    service = modulo.get(AgendamentosService);
  });

  describe('listar', () => {
    it('filtra o mês inteiro, inclusive na virada de dezembro para janeiro', async () => {
      await service.listar({ pagina: 1, limite: 50, mes: '2026-12' }, admin);
      expect(repositorio.filtrosDaLista).toMatchObject({
        periodo: { inicio: new Date(2026, 11, 1), fim: new Date(2027, 0, 1) },
      });
    });
  });

  describe('criar', () => {
    it('cria o agendamento como solicitado para um veículo do cliente', async () => {
      const agendamento = await service.criar(pedido(), joao);

      expect(agendamento).toMatchObject({
        veiculoId: 10,
        clienteId: joao.id,
        status: 'solicitado',
      });
      expect(repositorio.agendamentos).toHaveLength(1);
    });

    it('responde 404 quando o veículo é de outro cliente', async () => {
      const erro = await capturarErro(
        service.criar(pedido({ veiculoId: 20 }), joao),
      );

      expect(erro).toBeInstanceOf(VeiculoNaoEncontradoException);
      expect(erro.getStatus()).toBe(404);
      expect(repositorio.agendamentos).toHaveLength(0);
    });

    it('responde 400 quando a data já passou', async () => {
      const ontem = new Date(Date.now() - UM_DIA).toISOString();

      const erro = await capturarErro(
        service.criar(pedido({ dataHora: ontem }), joao),
      );

      expect(erro).toBeInstanceOf(DataNoPassadoException);
      expect(erro.getStatus()).toBe(400);
      expect(repositorio.agendamentos).toHaveLength(0);
    });

    it('responde 409 quando o veículo já tem um agendamento em aberto', async () => {
      await service.criar(pedido(), joao);

      const erro = await capturarErro(service.criar(pedido(), joao));

      expect(erro).toBeInstanceOf(AgendamentoAtivoException);
      expect(erro.getStatus()).toBe(409);
      expect(repositorio.agendamentos).toHaveLength(1);
    });
  });

  describe('confirmar', () => {
    let id: number;

    beforeEach(async () => {
      ({ id } = await service.criar(pedido(), joao));
    });

    it('responde 400 quando o admin não informa o mecânico', async () => {
      const erro = await capturarErro(
        service.atualizarStatus(id, { status: 'confirmado' }, admin),
      );

      expect(erro).toBeInstanceOf(MecanicoObrigatorioException);
      expect(erro.getStatus()).toBe(400);
      expect(repositorio.agendamentos[0].status).toBe('solicitado');
      expect(repositorio.ordensServico).toHaveLength(0);
    });

    it('abre a ordem de serviço com o mecânico escolhido', async () => {
      const agendamento = await service.atualizarStatus(
        id,
        {
          status: 'confirmado',
          mecanicoId: ID_MECANICO,
          observacao: 'Trazer o carro às 8h',
        },
        admin,
      );

      expect(agendamento.status).toBe('confirmado');
      expect(agendamento.observacao).toBe('Trazer o carro às 8h');
      expect(repositorio.ordensServico).toHaveLength(1);
      expect(agendamento.ordemServico).toMatchObject({
        agendamentoId: id,
        veiculoId: 10,
        mecanicoId: ID_MECANICO,
        status: 'aberta',
      });
    });

    it('responde 403 quando o cliente tenta confirmar o próprio pedido', async () => {
      const erro = await capturarErro(
        service.atualizarStatus(
          id,
          { status: 'confirmado', mecanicoId: ID_MECANICO },
          joao,
        ),
      );

      expect(erro).toBeInstanceOf(ConfirmacaoSomenteAdminException);
      expect(erro.getStatus()).toBe(403);
      expect(repositorio.agendamentos[0].status).toBe('solicitado');
      expect(repositorio.ordensServico).toHaveLength(0);
    });
  });
});
