import { Before, BeforeAll } from '@cucumber/cucumber';
import bcrypt from 'bcryptjs';

let db;
let services;
let app;

BeforeAll(async function () {
  process.env.JWT_SECRET = 'bdd-secret-key-at-least-32-characters-long';
  process.env.DB_STORAGE = ':memory:';
  db = await import('../../src/models/index.js');
  app = (await import('../../src/app.js')).default;
  services = {
    usuario: (await import('../../src/services/UsuarioService.js'))
      .usuarioService,
    categoria: (await import('../../src/services/CategoriaService.js'))
      .categoriaService,
    produto: (await import('../../src/services/ProdutoService.js'))
      .produtoService,
    mesa: (await import('../../src/services/MesaService.js')).mesaService,
    comanda: (await import('../../src/services/ComandaService.js'))
      .comandaService,
    comandaItem: (await import('../../src/services/ComandaItemService.js'))
      .comandaItemService,
    pedido: (await import('../../src/services/PedidoService.js')).pedidoService,
    pedidoItem: (await import('../../src/services/PedidoItemService.js'))
      .pedidoItemService,
    pagamento: (await import('../../src/services/PagamentoService.js'))
      .pagamentoService,
    relatorio: (await import('../../src/services/RelatorioService.js'))
      .relatorioService,
  };
});

Before(async function () {
  await db.sequelize.sync({ force: true });
  const passwordHash = await bcrypt.hash('SenhaSegura123', 4);
  this.users = {};
  for (const role of ['ADMIN', 'GERENTE', 'CAIXA', 'GARCOM', 'COZINHEIRO']) {
    this.users[role] = await db.Usuario.create({
      nome: role,
      email: `${role.toLowerCase()}@bdd.test`,
      senha_hash: passwordHash,
      funcao: role,
    });
  }
  this.db = db;
  this.services = services;
  this.app = app;
  this.currentUser = null;
});
