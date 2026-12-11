import { createCrudController } from './createCrudController.js';
import { pedidoService } from '../services/PedidoService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/AppError.js';

export const pedidoController = {
  ...createCrudController(pedidoService),
  update: asyncHandler(async (req, res) => {
    const role = req.user?.role;
    if (!['ADMIN', 'GERENTE'].includes(role)) {
      const keys = Object.keys(req.body || {});
      const allowedStatus =
        role === 'CAIXA'
          ? ['PAGO']
          : role === 'COZINHEIRO'
            ? ['PREPARANDO', 'ENTREGUE']
            : role === 'GARCOM'
              ? ['CANCELADO']
              : [];
      if (
        keys.length !== 1 ||
        keys[0] !== 'status' ||
        !allowedStatus.includes(req.body.status)
      ) {
        throw new AppError(
          'Este perfil so pode alterar status do pedido dentro do proprio fluxo',
          403
        );
      }
    }
    const item = await pedidoService.update(
      Number(req.params.id),
      req.body,
      req.params
    );
    res.status(200).json(item);
  }),
};
