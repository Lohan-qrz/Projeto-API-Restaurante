import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import { authenticateAs } from '../support/authenticate.js';

Given('que estou autenticado como garcom', async function () {
  await authenticateAs(this, 'GARCOM');
});
When(
  'envio itens em momentos diferentes na mesma comanda e pago no caixa',
  async function () {
    const category = await this.services.categoria.create({ nome: 'Cozinha' });
    const product = await this.services.produto.create({
      nome: 'Prato',
      preco: 12,
      categoria_id: category.id,
    });
    const table = await this.services.mesa.create({
      numero: 22,
      status: 'LIVRE',
    });
    const comanda = await this.services.comanda.create({
      mesa_id: table.id,
      status: 'ABERTA',
    });
    const addItem = () =>
      this.services.comandaItem.create(
        { produto_id: product.id, quantidade: 1, preco_unitario: 12 },
        { id: comanda.id }
      );
    await addItem();
    const first = await this.services.comanda.sendToKitchen(
      comanda.id,
      this.currentUser.id
    );
    await addItem();
    const second = await this.services.comanda.sendToKitchen(
      comanda.id,
      this.currentUser.id
    );
    await this.services.pedido.update(second.pedido.id, {
      status: 'PREPARANDO',
    });
    await this.services.pedido.update(second.pedido.id, { status: 'ENTREGUE' });
    const payment = await this.services.pagamento.create({
      pedido_id: second.pedido.id,
      metodo: 'PIX',
      valor: 24,
      status: 'PAGO',
    });
    await this.services.pedido.update(second.pedido.id, { status: 'PAGO' });
    this.orderAndPayment = {
      first,
      second,
      payment,
      summary: await this.services.comanda.summary(comanda.id),
    };
  }
);
When('fecho a comanda de uma mesa ocupada', async function () {
  const table = await this.services.mesa.create({
    numero: 35,
    status: 'OCUPADA',
  });
  const comanda = await this.services.comanda.create({
    mesa_id: table.id,
    status: 'ABERTA',
  });
  const category = await this.services.categoria.create({ nome: 'Historico' });
  const product = await this.services.produto.create({
    nome: 'Sopa',
    preco: 9,
    categoria_id: category.id,
  });
  await this.services.comandaItem.create(
    { produto_id: product.id, quantidade: 1, preco_unitario: 9 },
    { id: comanda.id }
  );
  const sent = await this.services.comanda.sendToKitchen(
    comanda.id,
    this.currentUser.id
  );
  await this.services.comanda.close(comanda.id);
  this.closedState = {
    command: await this.services.comanda.findById(comanda.id),
    table: await this.db.Mesa.findByPk(table.id),
    order: await this.services.comanda.summary(comanda.id),
    sentOrderId: sent.pedido.id,
  };
});
Then('o pedido conserva o mesmo identificador total e historico', function () {
  const { first, second, payment, summary } = this.orderAndPayment;
  assert.equal(first.pedido.id, second.pedido.id);
  assert.equal(Number(second.pedido.total), 24);
  assert.equal(summary.pedido.itens.length, 2);
  assert.equal(summary.itens_pendentes.length, 0);
  assert.equal(Number(payment.valor), 24);
});
Then(
  'a comanda fecha a mesa fica livre e os itens continuam consultaveis',
  function () {
    assert.equal(this.closedState.command.status, 'FECHADA');
    assert.equal(this.closedState.table.status, 'LIVRE');
    assert.equal(
      this.closedState.order.pedido.id,
      this.closedState.sentOrderId
    );
    assert.equal(this.closedState.order.pedido.itens.length, 1);
  }
);
