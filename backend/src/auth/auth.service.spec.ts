import { HttpException } from '@nestjs/common';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { OrdemServico } from '../ordens-servico/ordem-servico.entity';
import { Usuario } from '../usuarios/usuario.entity';
import { UsuariosRepository } from '../usuarios/usuarios.repository';
import { UsuariosService } from '../usuarios/usuarios.service';
import {
  ContaDesativadaException,
  CredenciaisInvalidasException,
  EmailJaCadastradoException,
} from './auth.excecoes';
import { AuthService } from './auth.service';
import { CadastroDto } from './dto/cadastro.dto';

// devolve o erro da promessa, para conferir a classe, o status e a mensagem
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

// imita o select: false da coluna senha
function semSenha(usuario: Usuario) {
  const copia: Partial<Usuario> = { ...usuario };
  delete copia.senha;
  return copia as Usuario;
}

describe('AuthService', () => {
  let service: AuthService;
  let jwtService: JwtService;
  // a "tabela" de usuários do repositório falso
  let usuarios: Usuario[];
  let hashSenhaCorreta: string;
  let repositorioFalso: ReturnType<typeof criarRepositorioFalso>;

  // repositório do TypeORM falso: guarda tudo em memória, sem banco
  function criarRepositorioFalso() {
    return {
      findOneBy: jest.fn((where: { id?: number; email?: string }) => {
        const usuario = usuarios.find(
          (u) =>
            (where.id === undefined || u.id === where.id) &&
            (where.email === undefined || u.email === where.email),
        );
        return Promise.resolve(usuario ? semSenha(usuario) : null);
      }),
      // só devolve a senha quando a consulta a seleciona explicitamente
      findOne: jest.fn(
        (opcoes: {
          where: { email: string };
          select?: { senha?: boolean };
        }) => {
          const usuario = usuarios.find((u) => u.email === opcoes.where.email);
          if (!usuario) {
            return Promise.resolve(null);
          }
          return Promise.resolve(
            opcoes.select?.senha ? { ...usuario } : semSenha(usuario),
          );
        },
      ),
      findOneByOrFail: jest.fn((where: { id: number }) => {
        const usuario = usuarios.find((u) => u.id === where.id);
        return usuario
          ? Promise.resolve(semSenha(usuario))
          : Promise.reject(new Error('usuário não encontrado'));
      }),
      create: jest.fn((dados: Partial<Usuario>) => ({ ...dados }) as Usuario),
      save: jest.fn((usuario: Usuario) => {
        const gravado = { ...usuario, id: usuarios.length + 1 };
        usuarios.push(gravado);
        return Promise.resolve({ ...gravado });
      }),
    };
  }
  const cadastro: CadastroDto = {
    nome: 'Ana Souza',
    email: 'Ana.Souza@Email.com',
    senha: 'senha-segura-123',
    telefone: '41999990000',
    endereco: {
      cep: '85902-000',
      logradouro: 'Rua Sete de Setembro',
      numero: '100',
      complemento: '',
      bairro: 'Centro',
      cidade: 'Toledo',
      uf: 'PR',
    },
  };

  function gravarAna() {
    usuarios.push({
      id: 1,
      nome: 'Ana Souza',
      email: 'ana.souza@email.com',
      senha: hashSenhaCorreta,
      telefone: null,
      papel: 'cliente',
    } as Usuario);
  }

  beforeAll(async () => {
    hashSenhaCorreta = await bcrypt.hash('senha-correta', 10);
  });

  beforeEach(async () => {
    usuarios = [];
    repositorioFalso = criarRepositorioFalso();
    jest.clearAllMocks();

    const modulo = await Test.createTestingModule({
      imports: [
        JwtModule.register({
          secret: 'segredo-de-teste',
          signOptions: { expiresIn: '1h' },
        }),
      ],
      providers: [
        AuthService,
        UsuariosService,
        UsuariosRepository,
        { provide: getRepositoryToken(Usuario), useValue: repositorioFalso },
        // o UsuariosRepository também conta OS (para desativar mecânicos); aqui não é usado
        { provide: getRepositoryToken(OrdemServico), useValue: {} },
      ],
    }).compile();

    service = modulo.get(AuthService);
    jwtService = modulo.get(JwtService);
  });

  describe('cadastrar', () => {
    it('recusa e-mail já cadastrado com 409 (EmailJaCadastradoException)', async () => {
      gravarAna();

      // o mesmo e-mail com letras maiúsculas também conta como repetido
      const erro = await capturarErro(service.cadastrar(cadastro));

      expect(erro).toBeInstanceOf(EmailJaCadastradoException);
      expect(erro.getStatus()).toBe(409);
      expect(repositorioFalso.save).not.toHaveBeenCalled();
      expect(usuarios).toHaveLength(1);
    });

    it('sempre cria o usuário como cliente, mesmo se vier outro papel', async () => {
      const comPapel = { ...cadastro, papel: 'admin' } as CadastroDto;

      const resposta = await service.cadastrar(comPapel);

      expect(resposta.papel).toBe('cliente');
      expect(usuarios[0].papel).toBe('cliente');
    });

    it('grava o endereço com o CEP só em dígitos e sem complemento vazio', async () => {
      await service.cadastrar(cadastro);

      expect(usuarios[0].endereco).toEqual({
        cep: '85902000',
        logradouro: 'Rua Sete de Setembro',
        numero: '100',
        complemento: null,
        bairro: 'Centro',
        cidade: 'Toledo',
        uf: 'PR',
      });
    });

    it('grava o e-mail em minúsculas', async () => {
      const resposta = await service.cadastrar(cadastro);

      expect(usuarios[0].email).toBe('ana.souza@email.com');
      expect(resposta.email).toBe('ana.souza@email.com');
    });

    it('grava a senha com hash bcrypt e não devolve a senha na resposta', async () => {
      const resposta = await service.cadastrar(cadastro);

      const gravada = usuarios[0].senha;
      expect(gravada).not.toBe(cadastro.senha);
      // $2b$10$: hash do bcrypt com custo 10
      expect(gravada).toMatch(/^\$2[aby]\$10\$/);
      await expect(bcrypt.compare(cadastro.senha, gravada)).resolves.toBe(true);
      expect(resposta).not.toHaveProperty('senha');
    });
  });

  describe('login', () => {
    beforeEach(() => {
      gravarAna();
    });

    it('recusa senha errada com 401 e a mensagem "E-mail ou senha inválidos"', async () => {
      const erro = await capturarErro(
        service.login({ email: 'ana.souza@email.com', senha: 'senha-errada' }),
      );

      expect(erro).toBeInstanceOf(CredenciaisInvalidasException);
      expect(erro.getStatus()).toBe(401);
      expect(erro.message).toBe('E-mail ou senha inválidos');
    });

    it('recusa e-mail inexistente com a mesma mensagem da senha errada', async () => {
      const erro = await capturarErro(
        service.login({ email: 'ninguem@email.com', senha: 'senha-correta' }),
      );

      expect(erro).toBeInstanceOf(CredenciaisInvalidasException);
      expect(erro.getStatus()).toBe(401);
      expect(erro.message).toBe('E-mail ou senha inválidos');
    });

    it('recusa conta desativada só depois da senha certa', async () => {
      usuarios[0].ativo = false;
      // senha errada: a mesma mensagem de sempre, sem revelar que a conta existe
      expect(
        await capturarErro(
          service.login({ email: 'ana.souza@email.com', senha: 'errada-123' }),
        ),
      ).toBeInstanceOf(CredenciaisInvalidasException);
      expect(
        await capturarErro(
          service.login({
            email: 'ana.souza@email.com',
            senha: 'senha-correta',
          }),
        ),
      ).toBeInstanceOf(ContaDesativadaException);
    });

    it('devolve o token e o usuário quando o e-mail e a senha estão certos', async () => {
      const resposta = await service.login({
        email: 'Ana.Souza@Email.com',
        senha: 'senha-correta',
      });

      expect(resposta.usuario).toEqual({
        id: 1,
        nome: 'Ana Souza',
        email: 'ana.souza@email.com',
        papel: 'cliente',
      });
      expect(resposta.usuario).not.toHaveProperty('senha');
      const payload = await jwtService.verifyAsync<{
        sub: number;
        email: string;
        papel: string;
      }>(resposta.token);
      expect(payload).toMatchObject({
        sub: 1,
        email: 'ana.souza@email.com',
        papel: 'cliente',
      });
    });
  });
});
