# Sistema de Gestão para Oficinas Mecânicas

Projeto Final da disciplina de PDSW — UTFPR, Câmpus Santa Helena (Tema 8).

O sistema centraliza o gerenciamento dos serviços de manutenção e reparação de veículos, que hoje costumam ser feitos manualmente ou em ferramentas separadas. Clientes, mecânicos e administradores acompanham veículos, agendamentos, ordens de serviço, orçamentos e o histórico de manutenções em um só lugar.

## Requisitos funcionais

| RF | Requisito | Perfil |
|----|-----------|--------|
| RF1 | Cadastro e autenticação | Cliente |
| RF2 | Cadastrar e gerenciar veículos (modelo, placa, ano de fabricação) | Cliente |
| RF3 | Solicitar agendamento de manutenção ou reparação | Cliente |
| RF4 | Visualizar e gerenciar agendamentos | Administrador |
| RF5 | Cadastrar diagnósticos e serviços necessários por veículo | Mecânico |
| RF6 | Elaborar orçamentos com peças, serviços e valores | Sistema |
| RF7 | Visualizar e aprovar ou rejeitar orçamentos | Cliente |
| RF8 | Atualizar o status da ordem de serviço | Mecânico |
| RF9 | Consultar o histórico de manutenções dos seus veículos | Cliente |

## Tecnologias

| Camada | Ferramentas |
|--------|-------------|
| Front-end | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, ESLint |
| Back-end | NestJS 11, TypeScript, @nestjs/config |

## Estrutura do repositório

```text
backend/    API REST em NestJS
frontend/   Aplicação web em Next.js (App Router)
docs/       Documentação do projeto
```

A arquitetura, o modelo de dados, as regras de negócio, as rotas da API e as páginas estão em [docs/arquitetura.md](docs/arquitetura.md).

## Como executar localmente

Pré-requisitos: Node.js 20.9 ou superior e npm.

### 1. Back-end (API)

```bash
cd backend
cp .env.example .env
npm install
npm run start:dev
```

A API sobe em `http://localhost:3001`.

### 2. Front-end

Em outro terminal:

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

A aplicação abre em `http://localhost:3000`.

## Scripts

| Ação | Back-end | Front-end |
|------|----------|-----------|
| Desenvolvimento | `npm run start:dev` | `npm run dev` |
| Build | `npm run build` | `npm run build` |
| Produção (após o build) | `npm run start:prod` | `npm run start` |
| Lint | `npm run lint` | `npm run lint` |

## Variáveis de ambiente

Os valores de exemplo ficam em `backend/.env.example` e `frontend/.env.example`. Os arquivos `.env` reais não são versionados.

| Projeto | Variável | Descrição | Exemplo |
|---------|----------|-----------|---------|
| backend | `NODE_ENV` | Ambiente de execução (`development` ou `production`) | `development` |
| backend | `PORT` | Porta da API | `3001` |
| frontend | `API_URL` | Endereço da API, lido apenas no servidor do Next.js | `http://localhost:3001` |
