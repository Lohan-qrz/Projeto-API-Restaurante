import assert from 'node:assert/strict';
import { Then, When } from '@cucumber/cucumber';

When(
  'edito um funcionario e tento promover alguem a administrador',
  async function () {
    const employee = await this.services.usuario.register({
      nome: 'Funcionario',
      email: 'funcionario@bdd.test',
      senha: 'SenhaSegura123',
      funcao: 'GARCOM',
    });
    this.updatedEmployee = await this.services.usuario.update(
      employee.id,
      { nome: 'Funcionario Atualizado', funcao: 'CAIXA' },
      { role: 'GERENTE' }
    );
    try {
      await this.services.usuario.update(
        this.users.ADMIN.id,
        { funcao: 'ADMIN' },
        { role: 'GERENTE' }
      );
      this.promotionDenied = false;
    } catch (error) {
      this.promotionDenied = error.statusCode === 403;
    }
  }
);
Then('o perfil do funcionario muda e a promocao e negada', function () {
  assert.equal(this.updatedEmployee.nome, 'Funcionario Atualizado');
  assert.equal(this.updatedEmployee.funcao, 'CAIXA');
  assert.equal(this.promotionDenied, true);
});
