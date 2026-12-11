import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import jwt from 'jsonwebtoken';
import { authenticateAs } from '../support/authenticate.js';
import { authenticate } from '../../src/middlewares/auth.js';

Given('que estou autenticado como administrador', async function () {
  await authenticateAs(this, 'ADMIN');
});
Given('que estou autenticado como caixa', async function () {
  await authenticateAs(this, 'CAIXA');
});

When('tento autenticar com senha incorreta', async function () {
  try {
    await this.services.usuario.authenticate({
      email: 'admin@bdd.test',
      senha: 'errada',
    });
    this.authRejected = false;
  } catch (error) {
    this.authRejected = error.statusCode === 401;
  }
});
When('tento acessar uma rota protegida sem token', async function () {
  this.authError = await new Promise((resolve) =>
    authenticate({ headers: {} }, {}, (error) => resolve(error || null))
  );
});

Then('recebo um token valido', function () {
  const token = this.services.usuario.createToken(this.currentUser);
  assert.equal(jwt.verify(token, process.env.JWT_SECRET).role, 'ADMIN');
});
Then('a autenticacao e rejeitada', function () {
  assert.equal(this.authRejected, true);
});
Then('a requisicao e negada por falta de autenticacao', function () {
  assert.equal(this.authError.statusCode, 401);
});
