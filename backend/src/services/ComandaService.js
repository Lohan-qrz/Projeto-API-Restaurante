import { BaseService } from './BaseService.js';
import {
  comandaFindOptions,
  comandaRepository,
} from '../repositories/ComandaRepository.js';
import { mesaRepository } from '../repositories/MesaRepository.js';
import {
  Cliente,
  Comanda,
  ComandaItem,
  Mesa,
  Pedido,
  PedidoItem,
  Produto,
  sequelize,
} from '../models/index.js';
import { assertExists, assertIn, requireFields } from '../utils/validation.js';
import { AppError } from '../utils/AppError.js';

const statusComanda = ['ABERTA', 'FECHADA', 'CANCELADA'];

const validateComanda = async (data, partial = false) => {
  if (!partial) requireFields(data, ['mesa_id', 'status']);
  if (data.status !== undefined) assertIn(data.status, statusComanda, 'status');
  if (data.mesa_id !== undefined)
    await assertExists(mesaRepository, data.mesa_id, 'Mesa');
  if (!partial && data.aberta_em === undefined) data.aberta_em = new Date();
  if (data.status === 'FECHADA' && data.fechada_em === undefined)
    data.fechada_em = new Date();
};

export const comandaService = new BaseService(comandaRepository, {
  resourceName: 'Comanda',
  findOptions: comandaFindOptions,
  validateCreate: (data) => validateComanda(data),
  validateUpdate: (data) => validateComanda(data, true),
});

comandaService.close = async (id) => {
  return sequelize.transaction(async (transaction) => {
    const comanda = await Comanda.findByPk(id, { transaction });
    if (!comanda) throw new AppError('Comanda não encontrada', 404);
    if (comanda.status !== 'ABERTA') {
      throw new AppError('Esta comanda não está aberta', 409);
    }

    await comanda.update(
      { status: 'FECHADA', fechada_em: new Date() },
      { transaction }
    );
    const outraComandaAberta = await Comanda.findOne({
      where: { mesa_id: comanda.mesa_id, status: 'ABERTA' },
      transaction,
    });
    if (!outraComandaAberta) {
      await Mesa.update(
        { status: 'LIVRE' },
        { where: { id: comanda.mesa_id }, transaction }
      );
    }
    return comanda;
  });
};

comandaService.sendToKitchen = async (id, usuarioId) => {
  return sequelize.transaction(async (transaction) => {
    const comanda = await Comanda.findByPk(id, { transaction });
    if (!comanda) throw new AppError('Comanda não encontrada', 404);
    if (comanda.status !== 'ABERTA') {
      throw new AppError('Esta comanda não está aberta', 409);
    }

    const itens = await ComandaItem.findAll({
      where: { comanda_id: comanda.id },
      transaction,
    });
    if (!itens.length)
      throw new AppError('Adicione itens antes de enviar', 422);

    let cliente = await Cliente.findOne({
      where: { telefone: '0000000000' },
      transaction,
    });
    if (!cliente) {
      cliente = await Cliente.create(
        { nome: 'Cliente balcão', telefone: '0000000000' },
        { transaction }
      );
    }
    const total = itens.reduce(
      (sum, item) =>
        sum + Number(item.preco_unitario) * Number(item.quantidade),
      0
    );
    let pedido = await Pedido.findOne({
      where: { comanda_id: comanda.id },
      transaction,
    });
    if (pedido && ['PAGO', 'CANCELADO'].includes(pedido.status)) {
      throw new AppError('Este pedido já foi encerrado no caixa', 409);
    }
    if (pedido) {
      await pedido.update(
        { total: Number(pedido.total) + total, status: 'AGUARDANDO' },
        { transaction }
      );
    } else {
      pedido = await Pedido.create(
        {
          tipo: 'MESA',
          status: 'AGUARDANDO',
          cliente_id: cliente.id,
          usuario_id: usuarioId,
          comanda_id: comanda.id,
          total,
          created_at: new Date(),
        },
        { transaction }
      );
    }
    await PedidoItem.bulkCreate(
      itens.map((item) => ({
        pedido_id: pedido.id,
        produto_id: item.produto_id,
        quantidade: item.quantidade,
        preco_unitario: item.preco_unitario,
        observacao: item.observacao,
      })),
      { transaction }
    );
    await ComandaItem.destroy({
      where: { comanda_id: comanda.id },
      transaction,
    });
    return {
      pedido,
      quantidade_itens: itens.length,
      total_acrescentado: total,
    };
  });
};

comandaService.summary = async (id) => {
  const comanda = await Comanda.findByPk(id);
  if (!comanda) throw new AppError('Comanda não encontrada', 404);
  const pedido = await Pedido.findOne({
    where: { comanda_id: comanda.id },
    include: [
      {
        model: PedidoItem,
        as: 'itens',
        include: [{ model: Produto, as: 'produto' }],
      },
    ],
  });
  const itensPendentes = await ComandaItem.findAll({
    where: { comanda_id: comanda.id },
    include: [{ model: Produto, as: 'produto' }],
  });
  return { comanda, pedido, itens_pendentes: itensPendentes };
};
