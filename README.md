# Sistema de Gestão para Oficinas Mecânicas

Projeto Final da disciplina de Programação e Desenvolvimento de Sistemas Web (PDSW) da UTFPR, Câmpus Santa Helena, Tema 8.

O sistema centraliza o gerenciamento dos serviços de manutenção e reparação de veículos, que hoje costumam ser feitos manualmente ou em ferramentas separadas. Clientes, mecânicos e administradores acompanham veículos, agendamentos, ordens de serviço, orçamentos e o histórico de manutenções em um só lugar.

## Equipe

- Gustavo Conte
- Igor Marchi
- Jefferson Korte

## Requisitos funcionais

| RF | Requisito | Perfil |
|----|-----------|--------|
| RF1 | Cadastro e autenticação | Cliente |
| RF2 | Cadastrar e gerenciar veículos (modelo, placa, ano de fabricação) | Cliente |
| RF3 | Solicitar agendamento de manutenção ou reparação | Cliente |
| RF4 | Visualizar e gerenciar agendamentos | Administrador |
| RF5 | Cadastrar diagnósticos e serviços necessários por veículo | Mecânico |
| RF6 | Elaborar orçamentos com peças, serviços e valores | Mecânico (total calculado pelo sistema) |
| RF7 | Visualizar e aprovar ou rejeitar orçamentos | Cliente |
| RF8 | Atualizar o status da ordem de serviço | Mecânico |
| RF9 | Consultar o histórico de manutenções dos seus veículos | Cliente |

## Tecnologias

| Camada | Ferramentas |
|--------|-------------|
| Front-end | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, react-hook-form, Zod, ESLint |
| Back-end | NestJS 11, TypeScript, TypeORM 0.3 com SQLite, @nestjs/config, class-validator, class-transformer, bcrypt, @nestjs/jwt, helmet, @nestjs/throttler, Jest |

## Estrutura do repositório

```text
backend/    API REST em NestJS (pastas por assunto: auth, usuarios, veiculos, agendamentos, ordens-servico, orcamentos)
frontend/   Aplicação web em Next.js (App Router, módulos em src/modules)
docs/       Contrato técnico da API e documentação do projeto
```

A arquitetura, o modelo de dados, os fluxos de status, as regras de negócio, as rotas da API e as páginas estão no contrato técnico: [docs/arquitetura.md](docs/arquitetura.md).

## Pré-requisitos

- Node.js 20.17 ou superior (testado no Node.js 24) e npm.
- Git.

O banco é um arquivo SQLite criado automaticamente na pasta `backend`. Não é preciso instalar nenhum servidor de banco de dados.

## Instalação do zero

```bash
git clone https://github.com/Gustavogconte/trabalho-final-web-oficina-mecanica.git
cd trabalho-final-web-oficina-mecanica
```

No Windows, clone numa pasta de caminho curto (por exemplo `C:\dev\oficina`), porque caminhos longos podem quebrar o build do Next.js.

### 1. Back-end (API)

```bash
cd backend
npm ci
cp .env.example .env        # no Windows (cmd/PowerShell): copy .env.example .env
```

Antes de continuar, abra o `.env`, troque o valor de `JWT_SECRET` por um texto longo e aleatório (o próprio `.env.example` mostra um comando para gerar um) e preencha `SEED_SENHA_ADMIN`, `SEED_SENHA_MECANICO` e `SEED_SENHA_CLIENTE` com as senhas dos usuários iniciais, de 8 a 72 caracteres. Depois rode o seed e suba a API:

```bash
npm run seed
npm run start:dev
```

Durante o `npm ci`, versões mais novas do npm podem avisar que alguns pacotes (como `bcrypt`, `sqlite3` e `sharp`) têm scripts de instalação. Esses avisos podem ser ignorados: a instalação termina normalmente.

A API sobe em `http://localhost:3001`.

### 2. Front-end

Em outro terminal, a partir da raiz do repositório:

```bash
cd frontend
npm ci
cp .env.example .env.local  # no Windows (cmd/PowerShell): copy .env.example .env.local
npm run dev
```

A aplicação abre em `http://localhost:3000`.

## Dados de exemplo (seed)

`npm run seed` apaga o banco, recria as tabelas e grava usuários e atendimentos de exemplo. Pode ser rodado de novo sempre que quiser voltar ao estado inicial.

| Papel | Nome | Senha |
|-------|------|-------|
| Administrador | Administrador da Oficina | `SEED_SENHA_ADMIN` |
| Mecânico | Carlos Mecânico | `SEED_SENHA_MECANICO` |
| Mecânico | Paula Mecânica | `SEED_SENHA_MECANICO` |
| Cliente | João Cliente | `SEED_SENHA_CLIENTE` |
| Cliente | Maria Cliente | `SEED_SENHA_CLIENTE` |

As senhas não ficam no repositório: cada uma é a que você definir no `.env` do back-end, na variável indicada. Os e-mails de acesso de cada usuário estão em `backend/src/seed.ts`.

Cada cenário do seed deixa um requisito pronto para demonstrar:

| Cliente e veículo | Situação | Requisito |
|-------------------|----------|-----------|
| João, Volkswagen Gol `ABC1D23` | agendamento solicitado | o administrador confirma (RF4) |
| João, Fiat Argo `BRA2E19` | OS em diagnóstico com Carlos | o mecânico registra diagnóstico e monta o orçamento (RF5, RF6) |
| Maria, Chevrolet Onix `QWE4R56` | orçamento pendente | a cliente aprova ou rejeita (RF7) |
| Maria, Hyundai HB20 `HBZ1A23` | OS aprovada com Paula | a mecânica inicia e conclui o serviço (RF8) |
| João, Volkswagen Gol `ABC1D23` | OS antiga concluída | histórico de manutenções (RF9) |

Mecânicos e administradores só entram pelo seed. O cadastro público sempre cria um cliente.

## Scripts

| Ação | Back-end | Front-end |
|------|----------|-----------|
| Desenvolvimento | `npm run start:dev` | `npm run dev` |
| Build | `npm run build` | `npm run build` |
| Produção (após o build) | `npm run start:prod` | `npm run start` |
| Seed (desenvolvimento) | `npm run seed` | |
| Seed (produção, após o build) | `npm run seed:prod` | |
| Testes | `npm test` | |
| Lint | `npm run lint` | `npm run lint` |

## Variáveis de ambiente

Os valores de exemplo ficam em `backend/.env.example` e `frontend/.env.example`. Os arquivos `.env` e `.env.local` reais e o arquivo do banco não são versionados.

| Projeto | Variável | Descrição | Exemplo |
|---------|----------|-----------|---------|
| backend | `NODE_ENV` | Ambiente de execução (`development` ou `production`); em produção o TypeORM não sincroniza as tabelas sozinho | `development` |
| backend | `PORT` | Porta da API | `3001` |
| backend | `DB_DATABASE` | Arquivo do banco SQLite, criado na pasta `backend` | `oficina.sqlite` |
| backend | `JWT_SECRET` | Segredo que assina os tokens JWT | texto longo e aleatório |
| backend | `SEED_SENHA_ADMIN`, `SEED_SENHA_MECANICO`, `SEED_SENHA_CLIENTE` | Senhas dos usuários iniciais criados pelo seed | de 8 a 72 caracteres |
| backend | `CORS_ORIGIN` | Origens que podem chamar a API pelo navegador, separadas por vírgula | `http://localhost:3000` |
| frontend | `API_URL` | Endereço da API, lido apenas no servidor do Next.js | `http://localhost:3001` |

## Rotas da API

Todas as respostas de sucesso vêm no formato `{ sucesso: true, dados }` e as de erro em `{ sucesso: false, erro: { status, mensagem, detalhes? }, caminho, timestamp }`. Só as rotas de cadastro e login são públicas; as outras exigem o cabeçalho `Authorization: Bearer <token>`.

| Assunto | Rotas |
|---------|-------|
| Autenticação | `POST /auth/cadastro`, `POST /auth/login`, `GET /auth/perfil` |
| Usuários (administrador) | `GET /usuarios?papel=&ativo=`, `GET /usuarios/:id`, `POST /usuarios`, `PATCH /usuarios/:id`, `PATCH /usuarios/:id/senha`, `PATCH /usuarios/:id/status` |
| Veículos | `GET /veiculos`, `POST /veiculos`, `GET /veiculos/:id`, `PATCH /veiculos/:id`, `DELETE /veiculos/:id`, `GET /veiculos/:id/historico` |
| Agendamentos | `GET /agendamentos`, `POST /agendamentos`, `GET /agendamentos/:id`, `PATCH /agendamentos/:id/status` |
| Ordens de serviço | `GET /ordens-servico`, `GET /ordens-servico/:id`, `POST /ordens-servico/:id/diagnosticos` (com até 3 fotos), `GET /ordens-servico/:id/fotos/:fotoId`, `PATCH /ordens-servico/:id/status` |
| Orçamentos | `GET /orcamentos`, `POST /orcamentos`, `GET /orcamentos/:id`, `PATCH /orcamentos/:id/resposta` |
| Relatórios | `GET /relatorios/resumo` (admin vê a oficina; mecânico, o próprio desempenho), `GET /relatorios/clientes` (admin) |

Os papéis, os dados de entrada, as validações e os códigos de erro de cada rota estão na seção 10 de [docs/arquitetura.md](docs/arquitetura.md).

## Demonstração e testes da API

- O passo a passo de RF1 a RF9, com os usuários e cenários do seed, está em [docs/roteiro-demonstracao.md](docs/roteiro-demonstracao.md).
- A coleção Postman v2.1 para os fluxos e erros 400, 401, 403, 404 e 409 está em [docs/requisicoes/oficina.postman_collection.json](docs/requisicoes/oficina.postman_collection.json). Importe-a e execute as requisições na ordem após `npm run seed`; o seed apaga e recria o banco.

## Segurança

- Senhas gravadas com bcrypt (custo 10) e nunca devolvidas pela API.
- Token JWT com validade de 1 hora, guardado pelo front-end num cookie `httpOnly`.
- Guards globais: autenticação, papel (403 para quem não tem permissão) e limite de requisições (100 por minuto; login com 5 tentativas por minuto).
- `helmet` nos cabeçalhos HTTP e CORS restrito às origens de `CORS_ORIGIN`.
- Cada usuário só acessa os próprios dados: o recurso de outro cliente responde 404.
- O administrador cria contas de mecânico, admin ou cliente e pode desativá-las. Conta desativada não entra mais, e o token que ela já tinha deixa de valer na hora, porque o `AuthGuard` confere no banco se o usuário continua ativo. O admin não desativa a própria conta, nem um mecânico com OS em andamento (409).
- Quem esquece a senha pede ao administrador, que define uma nova (`PATCH /usuarios/:id/senha`, 204). A senha nova também vai com bcrypt e nunca aparece na resposta; a antiga para de funcionar na hora.
- Fotos do diagnóstico: até 3 por diagnóstico, de até 2 MB, com o tipo conferido pelos bytes do arquivo (JPG, PNG ou WEBP). Ficam no banco, não numa pasta pública, e só abrem para quem pode ver a OS.

## Deploy

1. Configure as variáveis de ambiente do servidor com `NODE_ENV=production`, um `JWT_SECRET` forte e o `CORS_ORIGIN` com o endereço público do front-end.
2. Back-end:

   ```bash
   cd backend
   npm ci
   npm run build
   npm run seed:prod   # só uma vez, para criar as tabelas e os usuários iniciais
   npm run start:prod
   ```

3. Front-end, com `API_URL` apontando para o endereço da API:

   ```bash
   cd frontend
   npm ci
   npm run build
   npm run start
   ```

Atenção: o `seed:prod` apaga e recria o banco. Rode-o apenas na primeira publicação.
