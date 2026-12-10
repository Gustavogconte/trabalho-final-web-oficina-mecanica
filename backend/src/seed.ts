import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import * as bcrypt from 'bcrypt';
import { DataSource } from 'typeorm';
import { Agendamento } from './agendamentos/agendamento.entity';
import { AppModule } from './app.module';
import { TipoItem } from './orcamentos/item-orcamento.entity';
import { Orcamento } from './orcamentos/orcamento.entity';
import { Diagnostico } from './ordens-servico/diagnostico.entity';
import { OrdemServico } from './ordens-servico/ordem-servico.entity';
import { Endereco } from './usuarios/endereco';
import { Papel, Usuario } from './usuarios/usuario.entity';
import { Veiculo } from './veiculos/veiculo.entity';

// data relativa a hoje, para os dados continuarem coerentes em qualquer dia que o seed rodar
function dia(dias: number, hora: number) {
  const data = new Date();
  data.setDate(data.getDate() + dias);
  data.setHours(hora, 0, 0, 0);
  return data;
}

// item do orçamento com o subtotal calculado aqui, como o servidor faz
function item(
  tipo: TipoItem,
  descricao: string,
  quantidade: number,
  valorUnitario: number,
) {
  const subtotal = Math.round(quantidade * valorUnitario * 100) / 100;
  return { tipo, descricao, quantidade, valorUnitario, subtotal };
}

// soma dos subtotais, arredondada em centavos
function somar(itens: { subtotal: number }[]) {
  let total = 0;
  for (const i of itens) {
    total += i.subtotal;
  }
  return Math.round(total * 100) / 100;
}

async function executar() {
  // reaproveita a configuração da API: lê o .env e usa o mesmo banco e as mesmas entidades
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  });
  const banco = app.get(DataSource);
  const config = app.get(ConfigService);

  // as senhas dos usuários iniciais vêm do .env, que não vai para o repositório
  function senhaDoEnv(variavel: string) {
    const senha = config.get<string>(variavel);
    if (!senha) {
      throw new Error(
        `Defina ${variavel} no arquivo .env antes de rodar o seed.`,
      );
    }
    return senha;
  }
  const senhaAdmin = senhaDoEnv('SEED_SENHA_ADMIN');
  const senhaMecanico = senhaDoEnv('SEED_SENHA_MECANICO');
  const senhaCliente = senhaDoEnv('SEED_SENHA_CLIENTE');

  // apaga todas as tabelas e cria de novo, vazias
  await banco.synchronize(true);

  const usuarios = banco.getRepository(Usuario);
  const veiculos = banco.getRepository(Veiculo);
  const agendamentos = banco.getRepository(Agendamento);
  const ordens = banco.getRepository(OrdemServico);
  const diagnosticos = banco.getRepository(Diagnostico);
  const orcamentos = banco.getRepository(Orcamento);

  // cada usuário com o próprio hash, porque o bcrypt usa um sal diferente a cada chamada
  async function criarUsuario(
    nome: string,
    email: string,
    senha: string,
    papel: Papel,
    endereco?: Endereco,
  ) {
    const hash = await bcrypt.hash(senha, 10);
    return usuarios.save({ nome, email, senha: hash, papel, endereco });
  }

  await criarUsuario(
    'Administrador da Oficina',
    'admin@oficina.test',
    senhaAdmin,
    'admin',
  );
  const carlos = await criarUsuario(
    'Carlos Mecânico',
    'carlos@oficina.test',
    senhaMecanico,
    'mecanico',
  );
  const paula = await criarUsuario(
    'Paula Mecânica',
    'paula@oficina.test',
    senhaMecanico,
    'mecanico',
  );
  const joao = await criarUsuario(
    'João Cliente',
    'joao@cliente.test',
    senhaCliente,
    'cliente',
    {
      cep: '85902000',
      logradouro: 'Rua Barão do Rio Branco',
      numero: '1200',
      complemento: 'Apto 31',
      bairro: 'Centro',
      cidade: 'Toledo',
      uf: 'PR',
    },
  );
  const maria = await criarUsuario(
    'Maria Cliente',
    'maria@cliente.test',
    senhaCliente,
    'cliente',
    {
      cep: '85903000',
      logradouro: 'Avenida Parigot de Souza',
      numero: '450',
      complemento: null,
      bairro: 'Jardim Porto Alegre',
      cidade: 'Toledo',
      uf: 'PR',
    },
  );

  const gol = await veiculos.save({
    marca: 'Volkswagen',
    modelo: 'Gol',
    placa: 'ABC1D23',
    anoFabricacao: 2018,
    clienteId: joao.id,
  });
  const argo = await veiculos.save({
    marca: 'Fiat',
    modelo: 'Argo',
    placa: 'BRA2E19',
    anoFabricacao: 2021,
    clienteId: joao.id,
  });
  const onix = await veiculos.save({
    marca: 'Chevrolet',
    modelo: 'Onix',
    placa: 'QWE4R56',
    anoFabricacao: 2020,
    clienteId: maria.id,
  });
  const hb20 = await veiculos.save({
    marca: 'Hyundai',
    modelo: 'HB20',
    placa: 'HBZ1A23',
    anoFabricacao: 2019,
    clienteId: maria.id,
  });

  // RF9: Gol do João com uma OS antiga concluída e orçamento aprovado (histórico)
  const agendamentoAntigo = await agendamentos.save({
    veiculoId: gol.id,
    clienteId: joao.id,
    dataHora: dia(-60, 8),
    tipo: 'manutencao',
    descricao: 'Revisão dos 60 mil km',
    status: 'concluido',
    criadoEm: dia(-65, 10),
  });
  const osAntiga = await ordens.save({
    agendamentoId: agendamentoAntigo.id,
    veiculoId: gol.id,
    mecanicoId: carlos.id,
    status: 'concluida',
    concluidaEm: dia(-59, 17),
    criadoEm: dia(-60, 8),
  });
  await diagnosticos.save({
    ordemServicoId: osAntiga.id,
    descricao:
      'Óleo e filtros no fim da vida útil e pastilhas de freio dianteiras gastas',
    servicosNecessarios:
      'Troca de óleo e filtros e troca das pastilhas de freio dianteiras',
    criadoEm: dia(-60, 10),
  });
  const itensAntigos = [
    item('peca', 'Óleo 5W30 sintético (litro)', 4, 45.9),
    item('peca', 'Filtro de óleo', 1, 39.9),
    item('peca', 'Pastilhas de freio dianteiras', 1, 189.9),
    item('servico', 'Mão de obra da revisão', 1, 250),
  ];
  await orcamentos.save({
    ordemServicoId: osAntiga.id,
    status: 'aprovado',
    valorTotal: somar(itensAntigos),
    respondidoEm: dia(-60, 15),
    criadoEm: dia(-60, 12),
    itens: itensAntigos,
  });

  // RF4: agendamento solicitado do Gol, esperando o admin confirmar e escolher o mecânico
  await agendamentos.save({
    veiculoId: gol.id,
    clienteId: joao.id,
    dataHora: dia(3, 9),
    tipo: 'reparacao',
    descricao: 'Barulho na suspensão dianteira ao passar em lombadas',
    status: 'solicitado',
  });

  // RF5 e RF6: Argo do João em diagnóstico com o Carlos, pronto para receber o orçamento
  const agendamentoArgo = await agendamentos.save({
    veiculoId: argo.id,
    clienteId: joao.id,
    dataHora: dia(-1, 8),
    tipo: 'reparacao',
    descricao: 'Luz da injeção acesa e motor falhando em marcha lenta',
    status: 'confirmado',
  });
  const osArgo = await ordens.save({
    agendamentoId: agendamentoArgo.id,
    veiculoId: argo.id,
    mecanicoId: carlos.id,
    status: 'em_diagnostico',
  });
  await diagnosticos.save({
    ordemServicoId: osArgo.id,
    descricao: 'Falha de ignição no cilindro 3 causada pela bobina com defeito',
    servicosNecessarios: 'Troca da bobina de ignição e das quatro velas',
  });

  // RF7: Onix da Maria com orçamento pendente, esperando a cliente aprovar ou rejeitar
  const agendamentoOnix = await agendamentos.save({
    veiculoId: onix.id,
    clienteId: maria.id,
    dataHora: dia(-2, 10),
    tipo: 'manutencao',
    descricao: 'Barulho ao frear e pedal de freio baixo',
    status: 'confirmado',
  });
  const osOnix = await ordens.save({
    agendamentoId: agendamentoOnix.id,
    veiculoId: onix.id,
    mecanicoId: carlos.id,
    status: 'aguardando_aprovacao',
  });
  await diagnosticos.save({
    ordemServicoId: osOnix.id,
    descricao:
      'Discos e pastilhas de freio dianteiros gastos e fluido de freio vencido',
    servicosNecessarios:
      'Troca de discos e pastilhas dianteiros e troca do fluido de freio',
  });
  const itensOnix = [
    item('peca', 'Par de discos de freio dianteiros', 1, 320),
    item('peca', 'Jogo de pastilhas de freio dianteiras', 1, 150),
    item('peca', 'Fluido de freio DOT 4 (500 ml)', 2, 32.5),
    item('servico', 'Mão de obra da troca dos freios', 1, 180),
  ];
  await orcamentos.save({
    ordemServicoId: osOnix.id,
    status: 'pendente',
    valorTotal: somar(itensOnix),
    observacao: 'Peças com garantia de 6 meses',
    itens: itensOnix,
  });

  // RF8: HB20 da Maria com orçamento aprovado e OS aprovada com a Paula, pronta para executar
  const agendamentoHb20 = await agendamentos.save({
    veiculoId: hb20.id,
    clienteId: maria.id,
    dataHora: dia(-1, 14),
    tipo: 'reparacao',
    descricao: 'Ar-condicionado não está gelando',
    status: 'confirmado',
  });
  const osHb20 = await ordens.save({
    agendamentoId: agendamentoHb20.id,
    veiculoId: hb20.id,
    mecanicoId: paula.id,
    status: 'aprovada',
  });
  await diagnosticos.save({
    ordemServicoId: osHb20.id,
    descricao:
      'Vazamento na válvula de expansão e gás do ar-condicionado abaixo do nível',
    servicosNecessarios: 'Troca da válvula de expansão e recarga do gás',
  });
  const itensHb20 = [
    item('peca', 'Válvula de expansão', 1, 210),
    item('peca', 'Gás refrigerante R134a', 1, 120),
    item('servico', 'Recarga e teste do ar-condicionado', 1, 150),
  ];
  await orcamentos.save({
    ordemServicoId: osHb20.id,
    status: 'aprovado',
    valorTotal: somar(itensHb20),
    respondidoEm: dia(-1, 17),
    itens: itensHb20,
  });

  await app.close();
  console.log(
    'Seed concluído: banco recriado com os usuários e os cenários de exemplo.',
  );
}

void executar();
