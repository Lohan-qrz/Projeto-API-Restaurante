import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import { authorize } from '../../src/middlewares/auth.js';
import { authenticateAs } from '../support/authenticate.js';

Given('que estou autenticado como gerente', async function () {
  await authenticateAs(this, 'GERENTE');
});
When('tento consultar metricas de gestao', async function () {
  this.permissionError = await new Promise((resolve) =>
    authorize('ADMIN', 'GERENTE')(
      { user: { role: this.currentUser.funcao } },
      {},
      (error) => resolve(error || null)
    )
  );
});
When('consulto todas as metricas', async function () {
  this.metrics = await Promise.all([
    this.services.relatorio.vendas(),
    this.services.relatorio.faturamento(),
    this.services.relatorio.ticketMedio(),
    this.services.relatorio.produtosMaisVendidos(),
    this.services.relatorio.vendasPorFuncionario(),
  ]);
});
Then('o acesso as metricas e negado', function () {
  assert.equal(this.permissionError.statusCode, 403);
});
Then('todas as metricas sao calculadas', function () {
  assert.equal(this.metrics.length, 5);
});
