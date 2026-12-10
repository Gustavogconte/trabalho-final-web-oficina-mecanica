import * as bcrypt from 'bcrypt';
import type { UsuarioLogado } from '../auth/usuario-atual.decorator';
import { EmailJaCadastradoException } from '../auth/auth.excecoes';
import { Usuario } from './usuario.entity';
import {
  DesativarPropriaContaException,
  MecanicoComOrdensEmAndamentoException,
  UsuarioNaoEncontradoException,
} from './usuarios.excecoes';
import { UsuariosRepository } from './usuarios.repository';
import { UsuariosService } from './usuarios.service';

describe('UsuariosService', () => {
  const admin: UsuarioLogado = { id: 1, email: 'admin@teste', papel: 'admin' };
  const mecanico = Object.assign(new Usuario(), {
    id: 5,
    papel: 'mecanico',
    ativo: true,
  });
  const repo = {
    buscarPorId: jest.fn(),
    buscarPorEmail: jest.fn(),
    criar: jest.fn((dados: Partial<Usuario>) =>
      Promise.resolve({ id: 9, ...dados }),
    ),
    atualizar: jest.fn((id: number, dados: Partial<Usuario>) =>
      Promise.resolve({ id, ...dados }),
    ),
    contarOrdensEmAndamento: jest.fn(),
  };
  const service = new UsuariosService(repo as unknown as UsuariosRepository);

  beforeEach(() => jest.clearAllMocks());

  it('o admin cria um mecânico com senha em hash e e-mail em minúsculas', async () => {
    repo.buscarPorEmail.mockResolvedValue(null);
    await service.criarPeloAdmin({
      nome: 'Rui',
      email: 'RUI@Oficina.test',
      senha: 'segredo123',
      papel: 'mecanico',
    });
    const [dados] = repo.criar.mock.calls[0];
    expect(dados).toMatchObject({
      email: 'rui@oficina.test',
      papel: 'mecanico',
    });
    expect(dados.senha).not.toBe('segredo123');
  });

  it('recusa e-mail que já existe', async () => {
    repo.buscarPorEmail.mockResolvedValue(mecanico);
    await expect(
      service.criarPeloAdmin({
        nome: 'Rui',
        email: 'x@y.z',
        senha: 'segredo123',
        papel: 'admin',
      }),
    ).rejects.toBeInstanceOf(EmailJaCadastradoException);
  });

  it('não troca o e-mail para um que já é de outra pessoa', async () => {
    repo.buscarPorId.mockResolvedValue(mecanico);
    repo.buscarPorEmail.mockResolvedValue({ id: 7 });
    await expect(
      service.atualizar(5, { email: 'Outra@Oficina.test' }),
    ).rejects.toBeInstanceOf(EmailJaCadastradoException);
    expect(repo.atualizar).not.toHaveBeenCalled();
  });

  it('mantém o próprio e-mail na edição e grava em minúsculas', async () => {
    repo.buscarPorId.mockResolvedValue(mecanico);
    repo.buscarPorEmail.mockResolvedValue({ id: 5 });
    await service.atualizar(5, { email: 'Carlos@Oficina.test' });
    expect(repo.atualizar).toHaveBeenCalledWith(
      5,
      expect.objectContaining({ email: 'carlos@oficina.test' }),
    );
  });

  it('redefine a senha gravando só o hash', async () => {
    repo.buscarPorId.mockResolvedValue(mecanico);
    await service.redefinirSenha(5, { senha: 'novaSenha123' });
    const [, dados] = repo.atualizar.mock.calls[0];
    expect(dados.senha).not.toBe('novaSenha123');
    await expect(bcrypt.compare('novaSenha123', dados.senha!)).resolves.toBe(
      true,
    );
  });

  it('não deixa o admin desativar a própria conta', async () => {
    repo.buscarPorId.mockResolvedValue(
      Object.assign(new Usuario(), { id: admin.id, papel: 'admin' }),
    );
    await expect(
      service.mudarStatus(admin.id, { ativo: false }, admin),
    ).rejects.toBeInstanceOf(DesativarPropriaContaException);
    expect(repo.atualizar).not.toHaveBeenCalled();
  });

  it('não desativa mecânico com OS em andamento', async () => {
    repo.buscarPorId.mockResolvedValue(mecanico);
    repo.contarOrdensEmAndamento.mockResolvedValue(2);
    await expect(
      service.mudarStatus(mecanico.id, { ativo: false }, admin),
    ).rejects.toBeInstanceOf(MecanicoComOrdensEmAndamentoException);
    expect(repo.atualizar).not.toHaveBeenCalled();
  });

  it('desativa o mecânico sem OS em andamento', async () => {
    repo.buscarPorId.mockResolvedValue(mecanico);
    repo.contarOrdensEmAndamento.mockResolvedValue(0);
    await service.mudarStatus(mecanico.id, { ativo: false }, admin);
    expect(repo.atualizar).toHaveBeenCalledWith(mecanico.id, { ativo: false });
  });

  it('responde 404 para usuário que não existe', async () => {
    repo.buscarPorId.mockResolvedValue(null);
    await expect(
      service.atualizar(99, { nome: 'Novo nome' }),
    ).rejects.toBeInstanceOf(UsuarioNaoEncontradoException);
  });
});
