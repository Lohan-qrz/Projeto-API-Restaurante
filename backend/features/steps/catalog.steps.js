import assert from 'node:assert/strict';
import { Then, When } from '@cucumber/cucumber';

When(
  'crio atualizo consulto e removo categoria produto e mesa',
  async function () {
    const category = await this.services.categoria.create({ nome: 'Lanches' });
    await this.services.categoria.update(category.id, { nome: 'Pratos' });
    assert.equal(
      (await this.services.categoria.findById(category.id)).nome,
      'Pratos'
    );
    const product = await this.services.produto.create({
      nome: 'Hamburguer',
      preco: 25,
      categoria_id: category.id,
    });
    await this.services.produto.update(product.id, { preco: 27 });
    assert.equal(
      Number((await this.services.produto.findById(product.id)).preco),
      27
    );
    const table = await this.services.mesa.create({
      numero: 10,
      status: 'LIVRE',
    });
    await this.services.mesa.update(table.id, { status: 'OCUPADA' });
    assert.equal(
      (await this.services.mesa.findById(table.id)).status,
      'OCUPADA'
    );
    await this.services.produto.delete(product.id);
    await this.services.categoria.delete(category.id);
    await this.services.mesa.delete(table.id);
    this.crudCompleted = true;
  }
);
When('tento criar produto com preco zero', async function () {
  const category = await this.services.categoria.create({ nome: 'Validacao' });
  try {
    await this.services.produto.create({
      nome: 'Invalido',
      preco: 0,
      categoria_id: category.id,
    });
    this.validationRejected = false;
  } catch (error) {
    this.validationRejected = error.statusCode === 422;
  }
});
When('atualizo e removo um item de pedido', async function () {
  const category = await this.services.categoria.create({
    nome: 'Itens pedido',
  });
  const product = await this.services.produto.create({
    nome: 'Item',
    preco: 5,
    categoria_id: category.id,
  });
  const client = await this.db.Cliente.create({
    nome: 'Cliente',
    telefone: '11900000000',
  });
  const order = await this.services.pedido.create({
    tipo: 'RETIRADA',
    status: 'AGUARDANDO',
    cliente_id: client.id,
    usuario_id: this.currentUser.id,
    total: 10,
  });
  const item = await this.services.pedidoItem.create(
    { produto_id: product.id, quantidade: 1, preco_unitario: 5 },
    { id: order.id }
  );
  this.updatedOrderItem = await this.services.pedidoItem.update(
    item.id,
    { quantidade: 2 },
    { id: order.id }
  );
  await this.services.pedidoItem.delete(item.id, { id: order.id });
  this.remainingOrderItems = await this.services.pedidoItem.list({
    id: order.id,
  });
});
Then('as operacoes CRUD terminam corretamente', function () {
  assert.equal(this.crudCompleted, true);
});
Then('a validacao rejeita o produto', function () {
  assert.equal(this.validationRejected, true);
});
Then('a quantidade atualizada e persistida e o item removido', function () {
  assert.equal(this.updatedOrderItem.quantidade, 2);
  assert.equal(this.remainingOrderItems.length, 0);
});
