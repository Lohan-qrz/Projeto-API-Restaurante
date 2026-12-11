import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import { request } from '../support/request.js';

Given('que me autentico como administrador pela API', async function () {
  this.apiToken = await login(this, 'ADMIN');
});
Given('que me autentico como caixa pela API', async function () {
  this.apiToken = await login(this, 'CAIXA');
});
Given('que me autentico como gerente pela API', async function () {
  this.apiToken = await login(this, 'GERENTE');
});
Given('que me autentico como garcom pela API', async function () {
  this.apiToken = await login(this, 'GARCOM');
});
When('consulto produtos pela API sem token', async function () {
  this.httpResponse = await request(this.app, { path: '/produtos' });
});
When('tento criar categoria e mesa pela API', async function () {
  const [category, table] = await Promise.all([
    request(this.app, {
      method: 'POST',
      path: '/categorias',
      token: this.apiToken,
      body: { nome: 'Sem permissao' },
    }),
    request(this.app, {
      method: 'POST',
      path: '/mesas',
      token: this.apiToken,
      body: { numero: 999, status: 'LIVRE' },
    }),
  ]);
  this.writeStatuses = [category.status, table.status];
});
When(
  'crio consulto atualizo e excluo uma categoria pela API',
  async function () {
    const created = await request(this.app, {
      method: 'POST',
      path: '/categorias',
      token: this.apiToken,
      body: { nome: 'Categoria HTTP' },
    });
    assert.equal(created.status, 201);
    this.httpCategory = JSON.parse(created.body);
    this.httpStatuses = [created.status];
    const read = await request(this.app, {
      path: `/categorias/${this.httpCategory.id}`,
      token: this.apiToken,
    });
    this.httpStatuses.push(read.status);
    const updated = await request(this.app, {
      method: 'PUT',
      path: `/categorias/${this.httpCategory.id}`,
      token: this.apiToken,
      body: { nome: 'Categoria atualizada HTTP' },
    });
    this.httpStatuses.push(updated.status);
    const removed = await request(this.app, {
      method: 'DELETE',
      path: `/categorias/${this.httpCategory.id}`,
      token: this.apiToken,
    });
    this.httpStatuses.push(removed.status);
  }
);
When('consulto vendas pela API', async function () {
  this.reportResponse = await request(this.app, {
    path: '/relatorios/vendas',
    token: this.apiToken,
  });
});
When('tento cadastrar produto com preco zero pela API', async function () {
  const category = await request(this.app, {
    method: 'POST',
    path: '/categorias',
    token: this.apiToken,
    body: { nome: 'Categoria de validacao' },
  });
  const { id } = JSON.parse(category.body);
  this.validationResponse = await request(this.app, {
    method: 'POST',
    path: '/produtos',
    token: this.apiToken,
    body: { nome: 'Preco invalido', preco: 0, categoria_id: id },
  });
});
When(
  'tento alterar o total do pedido autenticado como caixa',
  async function () {
    const client = await request(this.app, {
      method: 'POST',
      path: '/clientes',
      token: this.apiToken,
      body: { nome: 'Cliente teste', telefone: '11988887777' },
    });
    const clientId = JSON.parse(client.body).id;
    const order = await request(this.app, {
      method: 'POST',
      path: '/pedidos',
      token: this.apiToken,
      body: {
        tipo: 'RETIRADA',
        status: 'AGUARDANDO',
        cliente_id: clientId,
        usuario_id: 1,
        total: 20,
      },
    });
    const orderId = JSON.parse(order.body).id;
    const cashier = await login(this, 'CAIXA');
    this.totalChangeResponse = await request(this.app, {
      method: 'PATCH',
      path: `/pedidos/${orderId}`,
      token: cashier,
      body: { total: 0.01 },
    });
  }
);
When('completo um pedido usando as rotas da aplicacao', async function () {
  const adminToken = this.apiToken;
  const waiterToken = await login(this, 'GARCOM');
  const cashierToken = await login(this, 'CAIXA');
  const kitchenToken = await login(this, 'COZINHEIRO');
  const call = async (method, path, token, body) => {
    const response = await request(this.app, { method, path, token, body });
    assert.ok(
      response.status >= 200 && response.status < 300,
      `${method} ${path}: ${response.status} ${response.body}`
    );
    return response.body ? JSON.parse(response.body) : null;
  };
  const category = await call('POST', '/categorias', adminToken, {
    nome: 'Fluxo API',
  });
  const product = await call('POST', '/produtos', adminToken, {
    nome: 'Prato API',
    preco: 15,
    categoria_id: category.id,
  });
  const table = await call('POST', '/mesas', adminToken, {
    numero: 701,
    status: 'LIVRE',
  });
  const comanda = await call('POST', '/comandas', waiterToken, {
    mesa_id: table.id,
    status: 'ABERTA',
  });
  await call('PATCH', `/mesas/${table.id}`, waiterToken, { status: 'OCUPADA' });
  await call('POST', `/comandas/${comanda.id}/itens`, waiterToken, {
    produto_id: product.id,
    quantidade: 2,
    preco_unitario: 15,
  });
  const firstSend = await call(
    'POST',
    `/comandas/${comanda.id}/enviar-cozinha`,
    waiterToken,
    {}
  );
  await call('POST', `/comandas/${comanda.id}/itens`, waiterToken, {
    produto_id: product.id,
    quantidade: 1,
    preco_unitario: 15,
  });
  const secondSend = await call(
    'POST',
    `/comandas/${comanda.id}/enviar-cozinha`,
    waiterToken,
    {}
  );
  const kitchenOrders = await call('GET', '/pedidos', kitchenToken);
  const orderItems = await call(
    'GET',
    `/pedidos/${firstSend.pedido.id}/itens`,
    kitchenToken
  );
  assert.ok(kitchenOrders.some((row) => row.id === firstSend.pedido.id));
  await call('PATCH', `/pedidos/${firstSend.pedido.id}`, kitchenToken, {
    status: 'PREPARANDO',
  });
  await call('PATCH', `/pedidos/${firstSend.pedido.id}`, kitchenToken, {
    status: 'ENTREGUE',
  });
  const paid = await call('POST', '/pagamentos', cashierToken, {
    pedido_id: secondSend.pedido.id,
    metodo: 'PIX',
    valor: 45,
    status: 'PAGO',
  });
  await call('PATCH', `/pedidos/${secondSend.pedido.id}`, cashierToken, {
    status: 'PAGO',
  });
  const summary = await call(
    'GET',
    `/comandas/${comanda.id}/resumo`,
    waiterToken
  );
  await call('POST', `/comandas/${comanda.id}/fechar`, waiterToken, {});
  const tables = await call('GET', '/mesas', waiterToken);
  this.apiOrderFlow = {
    orderId: firstSend.pedido.id,
    secondOrderId: secondSend.pedido.id,
    total: secondSend.pedido.total,
    itemCount: orderItems.length,
    paidOrderId: paid.pedido_id,
    summary,
    table: tables.find((row) => row.id === table.id),
  };
});
When('cancelo um pedido e tento paga-lo pela API', async function () {
  const adminToken = await login(this, 'ADMIN');
  const clientResponse = await request(this.app, {
    method: 'POST',
    path: '/clientes',
    token: adminToken,
    body: { nome: 'Cliente para cancelamento', telefone: '11977776666' },
  });
  const clientId = JSON.parse(clientResponse.body).id;
  const orderResponse = await request(this.app, {
    method: 'POST',
    path: '/pedidos',
    token: this.apiToken,
    body: {
      tipo: 'RETIRADA',
      status: 'AGUARDANDO',
      cliente_id: clientId,
      usuario_id: this.users.GARCOM.id,
      total: 25,
    },
  });
  this.cancelOrderId = JSON.parse(orderResponse.body).id;
  this.cancelResponse = await request(this.app, {
    method: 'PATCH',
    path: `/pedidos/${this.cancelOrderId}`,
    token: this.apiToken,
    body: { status: 'CANCELADO' },
  });
  const cashierToken = await login(this, 'CAIXA');
  this.cancelPaymentResponse = await request(this.app, {
    method: 'POST',
    path: '/pagamentos',
    token: cashierToken,
    body: {
      pedido_id: this.cancelOrderId,
      metodo: 'PIX',
      valor: 25,
      status: 'PAGO',
    },
  });
  this.canceledOrderResponse = await request(this.app, {
    path: `/pedidos/${this.cancelOrderId}`,
    token: this.apiToken,
  });
});
Then('a API responde {int}', function (status) {
  assert.equal(this.httpResponse.status, status);
});
Then('o relatorio retorna status {int}', function (status) {
  assert.equal(this.reportResponse.status, status);
});
Then('a API retorna erro de validacao {int}', function (status) {
  assert.equal(this.validationResponse.status, status);
});
Then('a alteracao de valor e negada com {int}', function (status) {
  assert.equal(this.totalChangeResponse.status, status);
});
Then('as duas operacoes sao negadas com {int}', function (status) {
  assert.deepEqual(this.writeStatuses, [status, status]);
});
Then('as respostas HTTP confirmam cada operacao CRUD', function () {
  assert.deepEqual(this.httpStatuses, [201, 200, 200, 204]);
});
Then('o mesmo pedido e pago uma vez e a mesa fica livre', function () {
  assert.equal(this.apiOrderFlow.paidOrderId, this.apiOrderFlow.orderId);
  assert.equal(this.apiOrderFlow.secondOrderId, this.apiOrderFlow.orderId);
  assert.equal(Number(this.apiOrderFlow.total), 45);
  assert.equal(this.apiOrderFlow.itemCount, 2);
  assert.equal(this.apiOrderFlow.summary.pedido.id, this.apiOrderFlow.orderId);
  assert.equal(this.apiOrderFlow.summary.pedido.itens.length, 2);
  assert.equal(this.apiOrderFlow.table.status, 'LIVRE');
});
Then('o pedido fica cancelado e o pagamento e recusado', function () {
  assert.equal(this.cancelResponse.status, 200, this.cancelResponse.body);
  assert.equal(JSON.parse(this.canceledOrderResponse.body).status, 'CANCELADO');
  assert.equal(
    this.cancelPaymentResponse.status,
    409,
    this.cancelPaymentResponse.body
  );
});

async function login(world, role) {
  const response = await request(world.app, {
    method: 'POST',
    path: '/auth/login',
    body: { email: `${role.toLowerCase()}@bdd.test`, senha: 'SenhaSegura123' },
  });
  assert.equal(response.status, 200, response.body);
  return JSON.parse(response.body).token;
}
