# Arquitetura e contrato da API

Este documento é o acordo entre o back-end e o front-end: estrutura de pastas, padrões de código, modelo de dados, regras de negócio, rotas da API e páginas. Toda mudança no contrato é feita aqui, no mesmo commit que altera o código.

## 1. Visão geral

```text
Navegador ──> Next.js (porta 3000) ──fetch──> API NestJS (porta 3001) ──TypeORM──> SQLite
              Server Components                controller → service → repository
              e Server Actions
```

- O navegador conversa só com o Next.js. As chamadas à API saem do servidor do Next (Server Components e Server Actions), com o token JWT lido de um cookie `httpOnly`.
- A proteção de verdade fica na API, com os guards. O `proxy.ts` do Next apenas evita abrir a área logada sem cookie.

## 2. Ferramentas e versões

| Camada | Ferramentas |
|---|---|
| Front-end | Next.js 16.2.3 (App Router), React 19.2.4, TypeScript, Tailwind CSS 4, react-hook-form, zod, @hookform/resolvers, ESLint |
| Back-end | NestJS 11, TypeScript, TypeORM 0.3, SQLite (`sqlite3`), @nestjs/config, class-validator, class-transformer, @nestjs/mapped-types, bcrypt, @nestjs/jwt, helmet, @nestjs/throttler, Jest |

- O TypeORM fica na linha 0.3 (`typeorm@0.3`): a linha 1.x removeu o driver do pacote `sqlite3`.
- Pacotes do NestJS na linha 11: `@nestjs/typeorm@11`, `@nestjs/jwt@11`, `@nestjs/mapped-types@2`.
- A interface usa somente Tailwind, sem biblioteca de componentes.

## 3. Estrutura de pastas

### Back-end

```text
backend/src/
  comum/           logger.middleware.ts, todos-erros.filter.ts, resposta.interceptor.ts,
                   paginacao.ts, dto/paginacao-query.dto.ts
  auth/            auth.module.ts, auth.controller.ts, auth.service.ts, auth.guard.ts,
                   papeis.guard.ts, publico.decorator.ts, papeis.decorator.ts,
                   usuario-atual.decorator.ts, auth.excecoes.ts, dto/
  usuarios/        usuario.entity.ts, usuarios.module.ts, usuarios.controller.ts,
                   usuarios.service.ts, usuarios.repository.ts, usuarios.excecoes.ts, dto/
  veiculos/        veiculo.entity.ts, veiculos.module.ts, veiculos.controller.ts,
                   veiculos.service.ts, veiculos.repository.ts, veiculos.excecoes.ts, dto/
  agendamentos/    agendamento.entity.ts e os mesmos arquivos do assunto
  ordens-servico/  ordem-servico.entity.ts, diagnostico.entity.ts e os mesmos arquivos
  orcamentos/      orcamento.entity.ts, item-orcamento.entity.ts e os mesmos arquivos
  seed.ts
  app.module.ts
  main.ts
```

Os testes ficam ao lado do service: `<assunto>.service.spec.ts`.

### Front-end

```text
frontend/src/
  app/(site)/          layout do site, página inicial, /servicos, /sobre
  app/(painel)/        layout protegido, /painel, /veiculos, /agendamentos,
                       /ordens-servico, /orcamentos
  app/login/  app/cadastro/
  app/_providers/      SessaoProvider (Context com o usuário logado)
  modules/<assunto>/   components/ hooks/ screens/ services/ types/ index.ts
  modules/comum/       componentes visuais compartilhados
  lib/schemas/         schemas Zod por assunto
  lib/api.ts           chamada à API (somente no servidor)
  lib/api-error.ts     classe ApiError
  lib/sessao.ts        cookie do token e usuário logado (somente no servidor)
  lib/acoes.ts         tipo de retorno das Server Actions
  lib/formatadores.ts  moeda, data e placa
  proxy.ts
```

## 4. Padrões do back-end

- O controller só trata HTTP: sem `if`, `for`, cálculo ou `try/catch`. O service concentra as regras. O repository é o único que acessa o banco e não lança 404.
- Rotas no plural e sem verbos. Ids com `ParseIntPipe`. Rotas fixas antes de `:id`.
- Status usados: 200, 201, 204 (remoção), 400 (validação), 401 (sem token ou token inválido), 403 (papel sem permissão), 404 (não existe ou pertence a outro usuário), 409 (conflito com regra de negócio). O login responde 200 (`@HttpCode(200)`).
- `ValidationPipe` global com `whitelist`, `forbidNonWhitelisted` e `transform`. Todo body e toda query têm DTO. Atualização usa `PartialType`.
- Exceções com o nome da regra, declaradas em `<assunto>.excecoes.ts`. Exemplo: `PlacaJaCadastradaException extends ConflictException`.
- Listas com `findAndCount`, `skip` e `take`; `limite` padrão 10 e máximo 50; resposta `{ itens, meta }`. `relations` para evitar N+1.
- Escritas que dependem umas das outras rodam em `dataSource.transaction`.
- Recurso de outro usuário responde 404. A checagem de dono fica no service.
- O SQLite não tem `ILike`: buscas usam `Like`.
- Senha com bcrypt custo 10, coluna `select: false`, nunca devolvida no JSON.
- JWT com `sub`, `email` e `papel`, validade de 1h, segredo em `JWT_SECRET`, registrado com `JwtModule.registerAsync` e `ConfigService`.
- Guards globais nesta ordem: `ThrottlerGuard`, `AuthGuard`, `PapeisGuard`. Rotas abertas usam `@Publico()`; rotas restritas usam `@Papeis(...)`. O usuário logado chega ao controller por `@UsuarioAtual()`, no formato `{ id, email, papel }`. Depois de validar o token, o `AuthGuard` busca o usuário no banco: se ele não existe mais ou foi desativado, responde 401 na hora, sem esperar o token expirar.
- Entidades carregadas pelo padrão `**/*.entity{.ts,.js}`. `synchronize: true` só quando `NODE_ENV` não é `production`.
- O middleware de log registra método, rota, status e tempo. Nunca registra o corpo da requisição.

## 5. Padrões do front-end

- `page.tsx` fino: só chama a Screen do módulo. Imports com `@/`.
- Server Component por padrão; `'use client'` só em componente interativo.
- Navegação com `<Link>` e `next/navigation`. `params` e `searchParams` sempre com `await`. Filtros e página ficam na URL.
- Componentes chamam o service do módulo, nunca a URL da API. O service usa `api()` de `lib/api.ts`, que confere `res.ok`, valida a resposta com Zod e usa `cache: "no-store"` de forma explícita.
- Toda tela com dados tem quatro estados: carregando (`loading.tsx`), vazio, erro (`error.tsx`) e sucesso. Recurso inexistente chama `notFound()`.
- Formulários com `zodResolver`, `defaultValues`, `mode: "onBlur"`, `reValidateMode: "onChange"`, mensagens de erro com `role="alert"` e botão travado durante o envio. A Server Action roda o mesmo schema com `safeParse` antes de chamar a API.
- O token fica no cookie `httpOnly` `oficina_token` (`sameSite: "lax"`, `secure` em produção, validade de 1h), gravado por Server Action. Nome e papel ficam no Context (`useSessao()`). Nada secreto usa o prefixo `NEXT_PUBLIC_`.
- Tailwind com abordagem mobile-first.

### Funções compartilhadas do front

```ts
// lib/api.ts (somente no servidor)
api<T>(caminho: string, schema: z.ZodType<T>, opcoes?: {
  metodo?: "GET" | "POST" | "PATCH" | "DELETE"
  corpo?: unknown
  autenticado?: boolean // padrão true: envia o token do cookie
}): Promise<T> // devolve `dados` já validado; lança ApiError quando !res.ok
// Respostas 204 usam o schema z.void().

// lib/api-error.ts
class ApiError extends Error { status: number; detalhes?: string[] }

// lib/sessao.ts (somente no servidor)
obterToken(): Promise<string | undefined>
salvarToken(token: string): Promise<void>
encerrarSessao(): Promise<void>
obterUsuarioLogado(): Promise<UsuarioSessao | null> // GET /auth/perfil
exigirUsuario(...papeis: Papel[]): Promise<UsuarioSessao> // sem sessão: /login; papel sem acesso: /painel

// lib/acoes.ts
type EstadoAcao = { ok: boolean; mensagem?: string; erros?: Record<string, string[]> }

// lib/schemas/comum.ts
paginadoSchema(itemSchema) // { itens, meta: { total, pagina, limite, totalPaginas } }
```

## 6. Modelo de dados

```text
Usuario (cliente)  1 ── N  Veiculo  1 ── N  Agendamento  1 ── 0..1  OrdemServico
Usuario (mecânico) 1 ── N  OrdemServico
OrdemServico       1 ── N  Diagnostico
OrdemServico       1 ── 0..1  Orcamento  1 ── N  ItemOrcamento
```

Os valores possíveis de cada enum ficam em constantes exportadas pelo arquivo da entidade (por exemplo `PAPEIS` e o tipo `Papel`) e são gravados como `simple-enum`. Toda chave estrangeira tem a relação (`@ManyToOne` ou `@OneToOne` com `@JoinColumn`) e a coluna de id explícita (`veiculoId`, `clienteId` etc.). Todas as tabelas têm `criadoEm` e as que mudam têm `atualizadoEm`.

### Usuario (`usuarios`)

| Campo | Tipo | Regras |
|---|---|---|
| `id` | inteiro | chave primária |
| `nome` | texto (100) | |
| `email` | texto (150) | único, gravado em minúsculas |
| `senha` | texto | hash bcrypt, `select: false` |
| `telefone` | texto (20) ou nulo | |
| `papel` | `cliente`, `mecanico`, `admin` | padrão `cliente` |
| `ativo` | booleano | padrão `true`; conta desativada não entra |
| `endereco` | colunas embutidas (`@Column(() => Endereco)`): `enderecoCep` (8 dígitos), `enderecoLogradouro`, `enderecoNumero`, `enderecoComplemento`, `enderecoBairro`, `enderecoCidade`, `enderecoUf` | todas podem ser nulas; obrigatório no cadastro de cliente, opcional para mecânico e admin |

### Veiculo (`veiculos`)

| Campo | Tipo | Regras |
|---|---|---|
| `id` | inteiro | |
| `marca` | texto (50) | |
| `modelo` | texto (80) | |
| `placa` | texto (7) | única, inclusive entre removidos; maiúsculas, sem hífen; formato `AAA9999` ou `AAA9A99` |
| `anoFabricacao` | inteiro | de 1950 até o ano atual + 1 |
| `clienteId` | Usuario | dono do veículo |
| `removidoEm` | data ou nulo | soft delete (`@DeleteDateColumn`) para preservar o histórico |

### Agendamento (`agendamentos`)

| Campo | Tipo | Regras |
|---|---|---|
| `id` | inteiro | |
| `veiculoId` | Veiculo | |
| `clienteId` | Usuario | dono do veículo no momento da solicitação |
| `dataHora` | data e hora | no futuro |
| `tipo` | `manutencao`, `reparacao` | |
| `descricao` | texto (500) | problema relatado ou serviço desejado |
| `status` | `solicitado`, `confirmado`, `cancelado`, `concluido` | padrão `solicitado` |
| `observacao` | texto (300) ou nulo | observação do administrador |

### OrdemServico (`ordens_servico`)

| Campo | Tipo | Regras |
|---|---|---|
| `id` | inteiro | |
| `agendamentoId` | Agendamento | único (1:1) |
| `veiculoId` | Veiculo | |
| `mecanicoId` | Usuario | mecânico responsável |
| `status` | `aberta`, `em_diagnostico`, `aguardando_aprovacao`, `aprovada`, `em_execucao`, `concluida`, `cancelada` | padrão `aberta` |
| `concluidaEm` | data ou nulo | |

### Diagnostico (`diagnosticos`)

| Campo | Tipo | Regras |
|---|---|---|
| `id` | inteiro | |
| `ordemServicoId` | OrdemServico | |
| `descricao` | texto (1000) | o que foi constatado |
| `servicosNecessarios` | texto (1000) | serviços recomendados |

### FotoDiagnostico (`fotos_diagnostico`)

| Campo | Tipo | Regras |
|---|---|---|
| `id` | inteiro | |
| `diagnosticoId` | Diagnostico | gravada junto com o diagnóstico (cascade insert, mesma transação) |
| `tipo` | texto (20) | `image/jpeg`, `image/png` ou `image/webp`, lido dos primeiros bytes do arquivo, não do que o navegador informa |
| `dados` | blob | a imagem; `select: false`, nunca sai no JSON |

Até 3 fotos por diagnóstico, de até 2 MB cada. A foto fica no próprio SQLite: não há pasta de uploads nem arquivo público, e ela só é entregue pela rota que confere o acesso à OS.

### Orcamento (`orcamentos`)

| Campo | Tipo | Regras |
|---|---|---|
| `id` | inteiro | |
| `ordemServicoId` | OrdemServico | único (1:1) |
| `status` | `pendente`, `aprovado`, `rejeitado` | padrão `pendente` |
| `valorTotal` | decimal (10,2) | soma dos subtotais, calculada no servidor |
| `observacao` | texto (500) ou nulo | |
| `respondidoEm` | data ou nulo | |

### ItemOrcamento (`itens_orcamento`)

| Campo | Tipo | Regras |
|---|---|---|
| `id` | inteiro | |
| `orcamentoId` | Orcamento | itens gravados junto com o orçamento |
| `tipo` | `peca`, `servico` | |
| `descricao` | texto (150) | |
| `quantidade` | inteiro | de 1 a 999 |
| `valorUnitario` | decimal (10,2) | de 0 a 100000, até 2 casas |
| `subtotal` | decimal (10,2) | quantidade × valor unitário, calculado no servidor |

## 7. Fluxos de status

### Agendamento

```text
solicitado ──(admin confirma e escolhe o mecânico)──> confirmado ──(OS concluída)──> concluido
    │                                                     │
    └──(cliente ou admin cancela)──> cancelado <──────────┘ (admin, enquanto a OS está aberta)
```

- O cliente cancela o próprio agendamento apenas em `solicitado`.
- O admin cancela em `solicitado`, ou em `confirmado` enquanto a OS ainda está `aberta`; nesse caso a OS também é cancelada.
- Ao confirmar, a OS é criada com status `aberta` na mesma transação.
- `concluido` só acontece pela conclusão da OS.

### Ordem de serviço

```text
aberta ─> em_diagnostico ─> aguardando_aprovacao ─> aprovada ─> em_execucao ─> concluida
```

| Transição | Quem | Como |
|---|---|---|
| `aberta` → `em_diagnostico` | mecânico responsável | rota de status ou primeiro diagnóstico registrado |
| `em_diagnostico` → `aguardando_aprovacao` | sistema | ao criar o orçamento |
| `aguardando_aprovacao` → `aprovada` | cliente | ao aprovar o orçamento |
| `aprovada` → `em_execucao` | mecânico responsável | exige orçamento aprovado |
| `em_execucao` → `concluida` | mecânico responsável | grava `concluidaEm` e conclui o agendamento |
| qualquer uma antes de `concluida` → `cancelada` | admin; mecânico enquanto `aberta` ou `em_diagnostico`; sistema quando o cliente rejeita o orçamento | cancela também o agendamento |

### Orçamento

```text
pendente ──(cliente aprova)──> aprovado   (OS vai para aprovada)
pendente ──(cliente rejeita)──> rejeitado (OS e agendamento são cancelados)
```

## 8. Regras de negócio

Todas ficam nos services.

1. O cadastro público sempre cria um `cliente`, com endereço obrigatório; o papel nunca vem no body. E-mail duplicado responde 409.
2. Login com mensagem única "E-mail ou senha inválidos" (401).
3. A placa é única no sistema (409) e é normalizada para maiúsculas sem hífen.
4. Só o dono vê, edita, remove e agenda o próprio veículo; o admin vê todos.
5. Veículo com agendamento `solicitado` ou `confirmado`, ou com OS em andamento, não pode ser removido (409). A remoção é soft delete.
6. Um veículo tem no máximo um agendamento ativo (`solicitado` ou `confirmado`) por vez (409). A data e hora precisam estar no futuro (400).
7. Confirmar um agendamento exige `mecanicoId` de um usuário com papel `mecanico` (400 se ausente ou inválido) e cria a OS na mesma transação.
8. Diagnóstico só pelo mecânico responsável, com a OS em `aberta` ou `em_diagnostico` (409 fora disso). O primeiro diagnóstico muda a OS para `em_diagnostico`.
9. Orçamento só pelo mecânico responsável, com a OS em `em_diagnostico` e ao menos um diagnóstico (409). Um orçamento por OS (409). Subtotais e total calculados no servidor; orçamento, itens e mudança da OS para `aguardando_aprovacao` na mesma transação.
10. Só o cliente dono responde ao orçamento, e uma única vez (`OrcamentoJaRespondidoException`, 409). Resposta e mudança da OS na mesma transação.
11. A execução só começa com orçamento aprovado (409).
12. Qualquer transição fora dos fluxos da seção 7 responde 409.
13. Só o admin cria usuários pelo painel e escolhe o papel (`cliente`, `mecanico` ou `admin`); cliente exige endereço (400). E-mail duplicado responde 409. Na edição mudam `nome`, `email` (409 se for de outra pessoa), `telefone` e `endereco` (sempre inteiro); o papel não muda (400). O admin também define uma senha nova para quem esqueceu a sua.
14. Conta desativada não faz login (401 "Conta desativada", só depois da senha certa) e o token dela deixa de valer. O admin não desativa a própria conta e não desativa mecânico com OS em andamento (`aberta` até `em_execucao`), ambos 409. Desativar não apaga nada: o histórico continua.
15. Confirmar agendamento exige mecânico ativo (400 se estiver desativado).

## 9. Formato das respostas

Sucesso:

```json
{ "sucesso": true, "dados": { "id": 1 } }
```

Lista paginada:

```json
{
  "sucesso": true,
  "dados": {
    "itens": [],
    "meta": { "total": 23, "pagina": 1, "limite": 10, "totalPaginas": 3 }
  }
}
```

Erro:

```json
{
  "sucesso": false,
  "erro": { "status": 400, "mensagem": "Dados inválidos", "detalhes": ["placa em formato inválido"] },
  "caminho": "/veiculos",
  "timestamp": "2026-12-08T18:00:00.000Z"
}
```

- Remoções respondem 204 sem corpo.
- Datas em ISO 8601. `dataHora` do agendamento é enviada com fuso, por exemplo `2026-12-15T09:00:00-03:00`.
- Valores em reais como `number` com até 2 casas.
- Paginação pela query: `pagina` (padrão 1) e `limite` (padrão 10, máximo 50).

## 10. Rotas da API

Papéis: **público** (sem token), **logado** (qualquer papel), `cliente`, `mecanico`, `admin`.

### Autenticação e usuários

| Método | Rota | Acesso | Entrada | Sucesso | Erros |
|---|---|---|---|---|---|
| POST | `/auth/cadastro` | público | `{ nome, email, senha, telefone?, endereco }` | 201, usuário sem senha | 400, 409 |
| POST | `/auth/login` | público | `{ email, senha }` | 200, `{ token, usuario: { id, nome, email, papel } }` | 400, 401, 429 |
| GET | `/auth/perfil` | logado | | 200, usuário logado | 401 |
| GET | `/usuarios` | admin | `?papel&ativo&pagina&limite` | 200, lista paginada | 400, 401, 403 |
| GET | `/usuarios/:id` | admin | | 200, usuário sem senha | 401, 403, 404 |
| POST | `/usuarios` | admin | `{ nome, email, senha, telefone?, papel, endereco? }` (obrigatório se `papel` for `cliente`) | 201, usuário sem senha | 400, 401, 403, 409 |
| PATCH | `/usuarios/:id` | admin | `{ nome?, email?, telefone?, endereco? }` (telefone vazio apaga) | 200, usuário atualizado | 400, 401, 403, 404, 409 |
| PATCH | `/usuarios/:id/senha` | admin | `{ senha }` | 204 | 400, 401, 403, 404 |
| PATCH | `/usuarios/:id/status` | admin | `{ ativo }` | 200, usuário atualizado | 400, 401, 403, 404, 409 |

Validação: `nome` de 3 a 100 caracteres, `email` válido, `senha` de 8 a 72, `telefone` até 20. `endereco` é um objeto `{ cep, logradouro, numero, complemento?, bairro, cidade, uf }`: CEP com 8 dígitos (com ou sem hífen, gravado sem), logradouro de 3 a 150, número de 1 a 10 (aceita "S/N"), complemento até 60, bairro e cidade de 2 a 80, UF uma das 27 siglas. Campo a mais dentro do endereço também responde 400.

### Veículos

| Método | Rota | Acesso | Entrada | Sucesso | Erros |
|---|---|---|---|---|---|
| GET | `/veiculos` | cliente, admin | `?busca&pagina&limite` (busca por placa ou modelo) | 200, paginada; cliente vê só os seus; admin vê todos com `cliente: { id, nome }` | 401, 403 |
| POST | `/veiculos` | cliente | `{ marca, modelo, placa, anoFabricacao }` | 201 | 400, 409 |
| GET | `/veiculos/:id` | dono, admin | | 200 | 404 |
| PATCH | `/veiculos/:id` | dono | campos parciais | 200 | 400, 404, 409 |
| DELETE | `/veiculos/:id` | dono | | 204 | 404, 409 |
| GET | `/veiculos/:id/historico` | dono, admin | `?pagina&limite` | 200, OS do veículo da mais recente para a mais antiga, com agendamento, mecânico, diagnósticos e orçamento com itens | 404 |

### Agendamentos

| Método | Rota | Acesso | Entrada | Sucesso | Erros |
|---|---|---|---|---|---|
| POST | `/agendamentos` | cliente | `{ veiculoId, dataHora, tipo, descricao }` | 201 | 400, 404, 409 |
| GET | `/agendamentos` | cliente, admin | `?status&data=AAAA-MM-DD&mes=AAAA-MM&pagina&limite` (`mes` traz o mês inteiro, para o calendário; com `data`, vale a data) | 200, paginada com `veiculo` e `cliente`; cliente vê só os seus | 400, 401, 403 |
| GET | `/agendamentos/:id` | dono, admin | | 200, com `veiculo`, `cliente` e `ordemServico` | 404 |
| PATCH | `/agendamentos/:id/status` | dono, admin | `{ status: "confirmado" \| "cancelado", mecanicoId?, observacao? }` | 200 | 400, 404, 409 |

Validação: `tipo` é `manutencao` ou `reparacao`; `descricao` de 5 a 500 caracteres; `observacao` até 300.

### Ordens de serviço

| Método | Rota | Acesso | Entrada | Sucesso | Erros |
|---|---|---|---|---|---|
| GET | `/ordens-servico` | logado | `?status&pagina&limite` | 200, paginada, com `veiculo` (e o dono, `veiculo.cliente`, só id e nome) e `mecanico`; mecânico vê as suas, cliente as dos seus veículos, admin todas | 401 |
| GET | `/ordens-servico/:id` | mecânico responsável, dono do veículo, admin | | 200, com `veiculo` (e o dono, `veiculo.cliente`, só id e nome), `agendamento`, `mecanico`, `diagnosticos` e `orcamento` com itens | 404 |
| POST | `/ordens-servico/:id/diagnosticos` | mecânico responsável | JSON `{ descricao, servicosNecessarios }` ou `multipart/form-data` com esses campos e até 3 arquivos em `fotos` | 201, com `fotos: [{ id }]` | 400, 404, 409, 413 |
| GET | `/ordens-servico/:id/fotos/:fotoId` | mecânico responsável, dono do veículo, admin | | 200, a imagem (fora do envelope `{ sucesso, dados }`) | 404 |
| PATCH | `/ordens-servico/:id/status` | mecânico responsável, admin | `{ status: "em_diagnostico" \| "em_execucao" \| "concluida" \| "cancelada" }` | 200 | 400, 404, 409 |

Validação: `descricao` e `servicosNecessarios` de 5 a 1000 caracteres.

### Orçamentos

| Método | Rota | Acesso | Entrada | Sucesso | Erros |
|---|---|---|---|---|---|
| POST | `/orcamentos` | mecânico responsável pela OS | `{ ordemServicoId, observacao?, itens: [{ tipo, descricao, quantidade, valorUnitario }] }` | 201, com itens e total | 400, 404, 409 |
| GET | `/orcamentos` | logado | `?status&pagina&limite` | 200, paginada; cliente vê os dos seus veículos, mecânico os das suas OS, admin todos | 401 |
| GET | `/orcamentos/:id` | dono do veículo, mecânico responsável, admin | | 200, com itens e `ordemServico` com o veículo | 404 |
| PATCH | `/orcamentos/:id/resposta` | dono do veículo | `{ decisao: "aprovado" \| "rejeitado" }` | 200 | 400, 404, 409 |

### Relatórios (`relatorios`, só leitura)

| Método | Rota | Quem | Entrada | Sucesso | Erros |
|---|---|---|---|---|---|
| GET | `/relatorios/resumo` | admin, mecânico | | 200; admin: `escopo: "oficina"`, OS, orçamentos e agendamentos por status, valor aprovado e pendente, taxa de aprovação, concluídas no mês, totais e desempenho por mecânico. Mecânico: `escopo: "mecanico"`, os mesmos números só das OS dele e a `fila` (próximas 5 OS pela data do agendamento) | 401, 403 |
| GET | `/relatorios/clientes` | admin | `?pagina&limite` | 200, paginada; cada cliente com contato, `veiculos` (ativos) e `atendimentos` (OS) | 400, 401, 403 |

Validação: de 1 a 30 itens; `tipo` é `peca` ou `servico`; `descricao` de 2 a 150 caracteres; `observacao` até 500.

## 11. Páginas do front-end

| Rota | Acesso | Conteúdo |
|---|---|---|
| `/` | público | página inicial |
| `/servicos` | público | serviços da oficina |
| `/sobre` | público | sobre o sistema e como funciona |
| `/login` | público | login; aceita `?destino=` para voltar à página pedida |
| `/cadastro` | público | cadastro de cliente, com endereço |
| `/painel` | logado | resumo e atalhos conforme o papel |
| `/veiculos` | cliente, admin | lista com busca e paginação |
| `/veiculos/novo` | cliente | cadastro de veículo |
| `/veiculos/[id]` | dono, admin | detalhe, edição e remoção |
| `/veiculos/[id]/historico` | dono, admin | histórico de manutenções |
| `/agendamentos` | cliente, admin | calendário do mês (padrão, `?mes=AAAA-MM`) ou lista com filtros de status e data (`?visao=lista`) |
| `/agendamentos/novo` | cliente | solicitação de agendamento |
| `/agendamentos/[id]` | dono, admin | detalhe; admin confirma com mecânico ou cancela; cliente cancela |
| `/ordens-servico` | logado | lista conforme o papel |
| `/ordens-servico/[id]` | mecânico responsável, dono, admin | detalhe; mecânico registra diagnóstico, monta orçamento e muda o status |
| `/orcamentos` | logado | lista conforme o papel |
| `/orcamentos/[id]` | dono, mecânico responsável, admin | detalhe com itens; cliente aprova ou rejeita |
| `/relatorios` | admin, mecânico | admin: números da oficina e desempenho da equipe; mecânico: "Meu desempenho" e a fila de trabalho |
| `/clientes` | admin | lista de clientes com contato, veículos e atendimentos |
| `/usuarios` | admin | todos os usuários, com abas por papel e situação (ativo ou desativado) |
| `/usuarios/novo` | admin | cria cliente (com endereço), mecânico ou admin |
| `/usuarios/[id]` | admin | seções com botão próprio: dados pessoais (nome, e-mail, telefone), endereço, redefinir senha e acesso (desativar ou reativar, com confirmação) |

Menu da área logada:

| Papel | Itens |
|---|---|
| cliente | Painel, Meus veículos, Agendamentos, Orçamentos, Ordens de serviço |
| mecanico | Painel, Ordens de serviço, Orçamentos, Meu desempenho |
| admin | Painel, Agendamentos, Ordens de serviço, Veículos, Orçamentos, Usuários, Relatórios |

## 12. Dados de exemplo (seed)

`npm run seed` apaga o banco, recria as tabelas e grava os dados abaixo. Em produção, depois do build, use `npm run seed:prod` uma única vez.

| Papel | Nome | Senha (variável do `.env`) |
|---|---|---|
| admin | Administrador da Oficina | `SEED_SENHA_ADMIN` |
| mecanico | Carlos Mecânico | `SEED_SENHA_MECANICO` |
| mecanico | Paula Mecânica | `SEED_SENHA_MECANICO` |
| cliente | João Cliente | `SEED_SENHA_CLIENTE` |
| cliente | Maria Cliente | `SEED_SENHA_CLIENTE` |

As senhas não são versionadas: o seed lê cada uma do `.env` e para com erro se alguma estiver vazia. Os e-mails dos usuários ficam em `backend/src/seed.ts`.

| Cenário | Situação | Requisito demonstrado |
|---|---|---|
| João, Volkswagen Gol `ABC1D23` | agendamento `solicitado` | admin confirma (RF4) |
| João, Fiat Argo `BRA2E19` | OS `em_diagnostico` com Carlos e um diagnóstico | mecânico monta o orçamento (RF5, RF6) |
| Maria, Chevrolet Onix `QWE4R56` | OS `aguardando_aprovacao` com Carlos e orçamento `pendente` | cliente aprova ou rejeita (RF7) |
| Maria, Hyundai HB20 `HBZ1A23` | OS `aprovada` com Paula | mecânica inicia e conclui (RF8) |
| João, Volkswagen Gol `ABC1D23` | OS antiga `concluida` com orçamento aprovado | histórico (RF9) |

## 13. Variáveis de ambiente

| Projeto | Variável | Uso | Exemplo |
|---|---|---|---|
| backend | `NODE_ENV` | `development` ou `production` | `development` |
| backend | `PORT` | porta da API | `3001` |
| backend | `DB_DATABASE` | arquivo do SQLite | `oficina.sqlite` |
| backend | `JWT_SECRET` | segredo do token | texto longo e aleatório |
| backend | `SEED_SENHA_ADMIN`, `SEED_SENHA_MECANICO`, `SEED_SENHA_CLIENTE` | senhas dos usuários do seed | de 8 a 72 caracteres |
| backend | `CORS_ORIGIN` | origens liberadas, separadas por vírgula | `http://localhost:3000` |
| frontend | `API_URL` | endereço da API, lido só no servidor | `http://localhost:3001` |
