# Sistema de Restaurante

Projeto acadêmico de desenvolvimento web para gestão de operações de restaurante. O repositório reúne uma API REST com persistência SQLite, um frontend React e testes de comportamento com Cucumber.

## Tecnologias

- Backend: Node.js, Express, Sequelize, SQLite, JWT, bcryptjs e CORS.
- Frontend: React, Vite, React Router e Bootstrap.
- Qualidade e testes: ESLint, Prettier e Cucumber/Gherkin.
- Documentação: OpenAPI em `swagger.yaml`.

## Estrutura

```text
backend/    API, modelos, banco, autenticação e testes BDD
frontend/   aplicação React
MER.png     Modelo entidade-relacionamento
diagrama-de-classes.png
swagger.yaml
```

## Pré-requisitos

Node.js 20 ou superior e npm.

## Instalação

Instale as dependências do backend:

```bash
cd backend
npm install
```

Crie o arquivo `backend/.env` com as configurações locais:

```env
PORT=3000
DB_DIALECT=sqlite
DB_STORAGE=database/database.sqlite
JWT_SECRET=abcdefghijklmnopqrstuvwxyzabcdefghij
JWT_EXPIRES_IN=8h
FRONTEND_ORIGIN=http://localhost:5173
ADMIN_NAME=Administrador
ADMIN_EMAIL=admin@restaurante.local
ADMIN_PASSWORD=123456
DEMO_USERS_PASSWORD=12345678
```

Instale as dependências do frontend:

```bash
cd ../frontend
npm install
```

Crie o arquivo `frontend/.env`:

```env
VITE_API_URL=http://localhost:3000
```

O endereço acima aponta diretamente para a API. Não envie os arquivos `.env` ao GitHub.

### Credenciais de demonstração

| Perfil | E-mail | Senha |
| --- | --- | --- |
| Administrador | `admin@restaurante.local` | `123456` |
| Gerente | `gerente@restaurante.local` | `12345678` |
| Garçom | `garcom@restaurante.local` | `12345678` |
| Atendimento (garçom) | `atendimento@restaurante.local` | `12345678` |
| Caixa | `caixa@restaurante.local` | `12345678` |
| Cozinha | `cozinha@restaurante.local` | `12345678` |

Essas credenciais são somente para demonstração e testes locais. Não utilize essas senhas em produção.

## Executar

Inicie o backend em um terminal:

```bash
cd backend
npm run dev
```

Inicie o frontend em outro terminal:

```bash
cd frontend
npm run dev
```

Abra o endereço mostrado pelo Vite, normalmente `http://localhost:5173`. A API inicia em `http://localhost:3000` e sincroniza as tabelas na inicialização. O comando `npm run db:sync`, executado na pasta `backend`, sincroniza o banco manualmente.

## Autenticação e permissões

- `POST /auth/login`: recebe `{ "email": "...", "senha": "..." }` e retorna um JWT e os dados públicos do usuário.
- `GET /auth/me`: exige o cabeçalho `Authorization: Bearer <token>`.
- `POST /auth/register`: exige token de administrador e recebe nome, e-mail, senha e função.
- Os recursos da API exigem JWT, exceto login e status.
- Relatórios ficam disponíveis para `ADMIN` e `GERENTE`.
- Operações financeiras e do iFood são permitidas para `ADMIN`, `GERENTE` e `CAIXA`.
- O gerenciamento de usuários permite consulta e edição por `ADMIN` e `GERENTE`; cadastro e exclusão são permitidos somente para `ADMIN`.
- A escrita de categorias e mesas é restrita a `ADMIN` e `GERENTE`.
- Comandas e itens podem ser operados por `ADMIN`, `GERENTE` e `GARCOM`.
- A cozinha pode avançar o status do pedido para preparo e entrega. O caixa pode marcar o pedido como pago. Esses perfis operacionais não podem alterar o valor comercial do pedido.
- Senhas são armazenadas com hash bcrypt. O hash não é retornado pela API.

## Principais endpoints

| Recurso | Endpoints |
| --- | --- |
| Autenticação | `POST /auth/login`, `GET /auth/me`, `POST /auth/register` |
| Usuários | `/usuarios` e `/usuarios/:id` (GET, POST, PUT, PATCH, DELETE conforme o papel) |
| Categorias, produtos, mesas, comandas, endereços, clientes, pedidos e pagamentos | CRUD nas rotas documentadas em `swagger.yaml` |
| Itens de comanda e pedido | `/comandas/:id/itens` e `/pedidos/:id/itens` |
| Resumo da comanda | `GET /comandas/:id/resumo` (itens enviados, pendentes e pedido acumulado) |
| Fechamento de comanda | `POST /comandas/:id/fechar` (ADMIN, GERENTE e GARCOM; fecha a comanda e libera a mesa) |
| Envio de itens para cozinha | `POST /comandas/:id/enviar-cozinha` (ADMIN, GERENTE e GARCOM; mantém um pedido por comanda, soma novos itens ao total e limpa somente os itens enviados da fila pendente) |
| Cancelamento de pedido | `PATCH /pedidos/:id` com `{ "status": "CANCELADO" }` (ADMIN, GERENTE e GARCOM; pedidos pagos ou já cancelados não podem ser cancelados) |
| iFood | `GET /integracoes/ifood/pedidos`, `GET /integracoes/ifood/pedidos/:id`, `POST /integracoes/ifood/webhook` |
| Relatórios | `GET /relatorios/vendas`, `/faturamento`, `/ticket-medio`, `/produtos-mais-vendidos`, `/vendas-por-funcionario` |

> **Observação:** a integração com o iFood ainda não está 100% concluída. As rotas disponíveis não representam uma integração completa com a plataforma.

Todas as rotas e formatos estão detalhados em `swagger.yaml`.

## Métricas dos relatórios

- Vendas contam e somam apenas pedidos com status `ENTREGUE` ou `FINALIZADO`. Pedidos aguardando, em preparo e cancelados não entram como venda concluída.
- Faturamento soma pagamentos com status `PAGO`. Pode divergir do valor dos pedidos concluídos se os pagamentos estiverem parciais, duplicados ou registrados em outro momento.
- Ticket médio é o valor dos pedidos concluídos dividido pela quantidade desses pedidos; retorna zero quando não há vendas.
- Produtos mais vendidos soma unidades dos itens associados a pedidos concluídos e ordena do maior para o menor.
- Vendas por funcionário soma o valor dos pedidos concluídos agrupado pelo usuário responsável.

## Frontend

Após autenticar, cada função é encaminhada à sua tela inicial: `ADMIN` e `GERENTE` ao painel, `GARCOM` ao atendimento, `CAIXA` ao caixa e `COZINHEIRO` à cozinha. A navegação e as rotas da API são protegidas por função.

O painel de gestão exibe vendas, faturamento, ticket médio, produtos mais vendidos e vendas por funcionário. Atendimento lista mesas em ordem numérica crescente, permite criar mesas, abrir e fechar comandas, filtrar produtos por todas as categorias cadastradas e incluir ou remover itens. Fechar uma comanda também libera a mesa quando não há outra comanda aberta nela.

Cada comanda mantém um único pedido: novos envios acrescentam itens e valor ao mesmo ID, e a tela mostra os itens já enviados e os ainda pendentes antes do fechamento. A operação é transacional para evitar pedidos duplicados em reenvios.

A tela **Pedidos** mostra o histórico, os itens, o responsável, o cliente, o status e o total, com filtro por status e atualização automática. Administradores, gerentes e garçons podem cancelar pedidos que ainda não foram pagos. Pedidos presenciais são identificados como `Presencial`.

A cozinha acompanha pedidos ativos, atualiza o preparo e marca pedidos como entregues. O caixa acompanha pedidos ativos e registra pagamentos. Delivery lista pedidos iFood recebidos. O cadastro de novos usuários só é permitido a um administrador.

## Testes BDD

Na pasta `backend`, execute:

```bash
npm run test:bdd
```

Os cenários Gherkin estão separados por domínio em `backend/features/`: `autenticacao.feature`, `relatorios.feature`, `catalogo.feature`, `funcionarios.feature`, `comandas.feature` e `rotas_api.feature`. Os steps ficam em arquivos por domínio dentro de `backend/features/steps/`, com preparação comum do SQLite em memória em `backend/features/support/`.

A suíte combina testes de serviços com cenários integrados pelo Express — login, middleware, controllers, rotas e banco — sem abrir porta de rede. O comando gera `backend/evidencias/cucumber-report.json` como evidência da execução.

## Verificações de estilo

```bash
cd backend
npm run lint
npm run format:check

cd ../frontend
npm run lint
npm run build
```

## Regras e tratamento de erros

Os Services validam campos, valores e referências antes de persistir. Erros são retornados como JSON com mensagem e status HTTP apropriado (`400`, `401`, `403`, `404`, `409`, `422` ou `500`).

## Entrega acadêmica

Desenvolvido no curso Técnico em Informática, IFPB - Campus Campina Grande.

Alunos: Gabriel Lohan Queiroz Sátiro, João Gustavo Barbosa Matias, José Isaias Gonzaga da Silva e Lucas Gabriel Silva Maciel.
