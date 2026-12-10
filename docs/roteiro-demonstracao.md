# Roteiro da demonstração

## Preparação

1. Siga o `README.md`: instale as dependências do projeto e configure os arquivos de ambiente.
2. No back-end, execute `npm run seed` e depois `npm run start:dev` (porta 3001).
3. No front-end, execute `npm run dev` (porta 3000).
4. Abra o site, mostre a navegação pública e acesse a área de login.

O seed recria o banco; use-o antes da apresentação para começar com os cenários conhecidos. Os e-mails dos usuários estão em `backend/src/seed.ts` e as senhas são as definidas no `.env` do back-end. Os IDs são gerados pelo banco, então localize os registros pela placa, modelo ou descrição, não por números fixos.

## Demonstração por requisito

### RF1 — Cadastro e autenticação

1. Abra **Cadastre-se** e crie uma conta de cliente com nome, e-mail, endereço (CEP, rua, número, bairro, cidade e UF) e senha válidos. Mostre que deixar o CEP incompleto ou não escolher a UF mostra o erro no próprio campo.
2. Saia e entre novamente com a conta criada.
3. Acesse `/painel` sem sessão para mostrar o redirecionamento ao login; após autenticar, confirme que a área logada abre.
4. No Postman, mostre que o cliente recebe `403` ao consultar `/usuarios` e que `/auth/perfil` sem token recebe `401`.

### RF2 e RF3 — Veículos e solicitação de agendamento

1. Como cliente, cadastre um veículo (marca, modelo, placa e ano) e abra seu detalhe.
2. Solicite um atendimento em `/agendamentos/novo`, selecione o veículo, escolha data futura, tipo e descrição.
3. Na lista, confira o status **Solicitado** e abra o detalhe.
4. Mostre o caso já preparado pelo seed: João tem um pedido solicitado para o Gol `ABC1D23`.

### RF4 — Gestão de agendamentos

1. Saia e entre como o administrador do seed.
2. Abra **Agendamentos**, entre no pedido do João e confirme escolhendo Carlos Mecânico.
3. Volte ao detalhe e mostre o status confirmado e a OS criada.
4. Mostre que uma transição fora do fluxo retorna `409` na coleção de requisições.

### RF5 e RF6 — Diagnóstico e orçamento

1. Saia e entre como o mecânico Carlos.
2. Abra as ordens de serviço e localize a do Fiat Argo `BRA2E19`, que está em diagnóstico.
3. Mostre o diagnóstico já gravado. Elabore um orçamento com pelo menos uma peça e um serviço; confira a prévia do total.
4. Envie o orçamento e mostre que o total oficial e os subtotais vieram calculados pelo servidor e que a OS passou a aguardar aprovação.
5. Para demonstrar a alteração de status, abra a OS aprovada do HB20 `HBZ1A23`, inicie a execução e conclua-a.

### RF7 — Aprovação ou rejeição pelo cliente

1. Saia e entre como a cliente Maria.
2. Abra o orçamento pendente do Chevrolet Onix `QWE4R56`, revise os itens e o total.
3. Aprove o orçamento (a interface pede confirmação) e mostre o status aprovado.
4. Para demonstrar rejeição sem alterar esse cenário, use um orçamento de teste criado durante a sessão do Postman; confirme a rejeição e mostre a OS/agendamento cancelados.

### RF8 e RF9 — Execução e histórico

1. Como a mecânica Paula, abra a OS aprovada do HB20.
2. Inicie a execução e conclua o serviço. Mostre a data de conclusão.
3. Entre como Maria e abra o histórico do HB20. Mostre OS concluída, diagnóstico, itens e total.
4. Entre como João e mostre o histórico anterior do Gol, criado pelo seed.

## Casos de erro para a banca

Use a coleção `docs/requisicoes/oficina.postman_collection.json` para demonstrar:

- **400** — corpo inválido, campo extra ou dados fora das regras de validação.
- **401** — perfil sem token ou com token inválido.
- **403** — cliente tentando acessar uma rota exclusiva do administrador.
- **404** — veículo, OS ou orçamento inexistente ou pertencente a outra pessoa.
- **409** — placa duplicada, agendamento ativo duplicado, diagnóstico fora de etapa, orçamento repetido ou transição inválida.

## Encerramento

Mostre a tela inicial, as áreas de cada papel e o repositório GitHub. Reforce que os dados são filtrados pelo papel e pelo vínculo do usuário, que os valores do orçamento são calculados na API e que conclusão/cancelamento atualizam os registros relacionados dentro de transações.
