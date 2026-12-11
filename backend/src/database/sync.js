import { sequelize } from '../models/index.js';
import { Usuario } from '../models/Usuario.js';
import { DataTypes } from 'sequelize';
import bcrypt from 'bcryptjs';

export const initializeDatabase = async () => {
  await sequelize.authenticate();
  // Keep startup non-destructive; schema changes belong in explicit migrations.
  await sequelize.sync();
  const pedidoColumns = await sequelize
    .getQueryInterface()
    .describeTable('pedidos');
  if (!pedidoColumns.comanda_id) {
    await sequelize.getQueryInterface().addColumn('pedidos', 'comanda_id', {
      type: DataTypes.INTEGER,
      allowNull: true,
    });
  }
  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
    const exists = await Usuario.findOne({ where: { email } });
    if (!exists) {
      await Usuario.create({
        nome: process.env.ADMIN_NAME || 'Administrador',
        email,
        senha_hash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 10),
        funcao: 'ADMIN',
      });
    }
  }

  if (process.env.DEMO_USERS_PASSWORD) {
    const demoUsers = [
      {
        nome: 'Gerente Demonstração',
        email: 'gerente@restaurante.local',
        funcao: 'GERENTE',
      },
      {
        nome: 'Atendimento Demonstração',
        email: 'atendimento@restaurante.local',
        funcao: 'GARCOM',
      },
      {
        nome: 'Caixa Demonstração',
        email: 'caixa@restaurante.local',
        funcao: 'CAIXA',
      },
      {
        nome: 'Cozinha Demonstração',
        email: 'cozinha@restaurante.local',
        funcao: 'COZINHEIRO',
      },
    ];

    for (const demoUser of demoUsers) {
      const exists = await Usuario.findOne({
        where: { email: demoUser.email },
      });
      if (!exists) {
        await Usuario.create({
          ...demoUser,
          senha_hash: await bcrypt.hash(process.env.DEMO_USERS_PASSWORD, 10),
        });
      }
    }
  }
};

if (process.argv[1]?.endsWith('sync.js')) {
  await initializeDatabase();
  await sequelize.close();
  console.log('Banco sincronizado com sucesso.');
}
