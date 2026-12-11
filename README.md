# Sistema de Restaurante

Projeto acadêmico de desenvolvimento web para gestão de operações de restaurante. O repositório reúne uma API REST com persistência SQLite, um frontend React e testes de comportamento com Cucumber.

## Tecnologias

- Backend: Node.js, Express, Sequelize, SQLite, JWT, bcryptjs, CORS.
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

Instale cada aplicação em seu diretório:

```bash
cd backend
npm install
```

Configure as variáveis necessárias em `backend/.env` antes de iniciar a API. Para o banco de demonstração, as credenciais de acesso são:

| Perfil | E-mail | Senha |
| --- | --- | --- |
| Administrador | `admin@restaurante.local` | `123456` |
| Gerente | `gerente@restaurante.local` | `12345678` |
| Garçom | `garcom@restaurante.local` | `12345678` |
| Atendimento (garçom) | `atendimento@restaurante.local` | `12345678` |
| Caixa | `caixa@restaurante.local` | `12345678` |
| Cozinha | `cozinha@restaurante.local` | `12345678` |

Essas senhas são apenas para demonstração e testes locais. Não as utilize em produção.

Depois instale o frontend:

```bash
cd ../frontend
npm install
```

O Vite encaminha chamadas `/api` para o backend local. Para outro endereço, defina `VITE_API_URL` no arquivo `frontend/.env`.

## Executar

Em um terminal:

```bash
cd backend
npm run dev
```

Em outro:

```bash
cd frontend
npm run dev
```

Abra o endereço mostrado pelo Vite, normalmente `http://localhost:5173`. A API inicia em `http://localhost:3000` e sincroniza as tabelas na inicialização. `npm run db:sync` sincroniza o banco manualmente.

## Autenticação e permissões

- `POST /auth/login`: recebe `{ "email": "...", "senha": "..." }` e retorna JWT e dados públicos do usuário.
- `GET /auth/me`: exige `Authorization: Bearer <token>`.
- `POST /auth/register`: exige token de administrador e recebe nome, e-mail, senha e função.
- Recursos da API exigem JWT (exceto login e status). Relatórios ficam disponíveis para `ADMIN` e `GERENTE`; operações financeiras e iFood para `ADMIN`, `GERENTE` e `CAIXA`; gerenciamento de usuários permite consulta/edição por `ADMIN` e `GERENTE` e cadastro/exclusão somente por `ADMIN`. Escrita de categorias e mesas fica restrita a `ADMIN` e `GERENTE`; comandas e itens podem ser operados por `ADMIN`, `GERENTE` e `GARCOM`. Cozinha só avança status do pedido para preparo/entrega, caixa só marca pedido como pago, e nenhum desses perfis operacionais altera o valor comercial do pedido.
- Senhas são armazenadas com hash bcrypt. O hash não é retornado pela API.

## Principais endpoints

| Recurso | Endpoints |
| --- | --- |
| Autenticação | `POST /auth/login`, `GET /auth/me`, `POST /auth/register` |
| Usuários | `/usuarios` e `/usuarios/:id` (GET, POST, PUT, PATCH, DELETE conforme papel) |
| Categorias, produtos, mesas, comandas, endereços, clientes, pedidos e pagamentos | CRUD nas rotas documentadas em `swagger.yaml` |
| Itens de comanda e pedido | `/comandas/:id/itens` e `/pedidos/:id/itens` |
| Resumo da comanda | `GET /comandas/:id/resumo` (itens enviados, pendentes e pedido acumulado) |
| Fechamento de comanda | `POST /comandas/:id/fechar` (ADMIN, GERENTE e GARCOM; fecha a comanda e libera a mesa) |
| Envio de itens para cozinha | `POST /comandas/:id/enviar-cozinha` (ADMIN, GERENTE e GARCOM; mantém um único pedido por comanda, soma novos itens ao total e limpa somente os itens enviados da fila pendente) |
| iFood | `GET /integracoes/ifood/pedidos`, `GET /integracoes/ifood/pedidos/:id`, `POST /integracoes/ifood/webhook` |
| Relatórios | `GET /relatorios/vendas`, `/faturamento`, `/ticket-medio`, `/produtos-mais-vendidos`, `/vendas-por-funcionario` |

> **Observação:** a integração com o iFood ainda não está 100% concluída; as rotas disponíveis não representam uma integração completa com a plataforma.

Todas as rotas e formatos estão detalhados em `swagger.yaml`.

## Métricas dos relatórios

- Vendas conta e soma apenas pedidos com status `ENTREGUE` ou `FINALIZADO`; pedidos aguardando, em preparo e cancelados não entram como venda concluída.
- Faturamento soma pagamentos com status `PAGO`. Pode divergir do valor de pedidos concluídos se os pagamentos estiverem parciais, duplicados ou registrados em outro momento.
- Ticket médio é o valor dos pedidos concluídos dividido pela quantidade desses pedidos; retorna zero quando não há vendas.
- Produtos mais vendidos soma unidades dos itens associados a pedidos concluídos e ordena do maior para o menor.
- Vendas por funcionário soma o valor dos pedidos concluídos agrupado pelo usuário responsável.

## Frontend

Após autenticar, cada função é encaminhada à sua tela inicial: `ADMIN` e `GERENTE` ao painel, `GARCOM` ao atendimento, `CAIXA` ao caixa e `COZINHEIRO` à cozinha. A navegação e as rotas da API continuam protegidas por função. O painel de gestão exibe vendas, faturamento, ticket médio, produtos mais vendidos e vendas por funcionário. Atendimento lista mesas em ordem numérica crescente, permite criar mesas, abrir e fechar comandas, filtrar produtos por todas as categorias cadastradas e incluir ou remover itens. Fechar uma comanda também libera a mesa quando não há outra comanda aberta nela. Cada comanda mantém um único pedido: novos envios acrescentam itens e valor ao mesmo ID, e a tela mostra juntos os itens já enviados e os ainda pendentes antes do fechamento. A operação é transacional, evitando pedidos duplicados em reenvios. A tela Pedidos mostra o histórico de pedidos, seus itens, responsável, cliente, status e total, com filtro por status e atualização automática; pedidos presenciais são identificados como `Presencial`. A cozinha acompanha pedidos ativos, atualiza o preparo e marca pedidos como entregues. O caixa acompanha pedidos ativos e registra pagamentos. Delivery lista pedidos iFood recebidos. O cadastro de novos usuários só é permitido a um administrador.

## Testes BDD

Na pasta `backend`:

```bash
npm run test:bdd
```

Os cenários Gherkin estão separados por domínio em `backend/features/`: `autenticacao.feature`, `relatorios.feature`, `catalogo.feature`, `funcionarios.feature`, `comandas.feature` e `rotas_api.feature`. Os steps ficam em arquivos por domínio dentro de `backend/features/steps/`, com preparação comum do SQLite em memória em `backend/features/support/`. A suíte combina testes de serviços com cenários integrados pelo Express (login, middleware, controllers, rotas e banco), sem abrir porta de rede. O comando gera `backend/evidencias/cucumber-report.json` como evidência da execução.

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
