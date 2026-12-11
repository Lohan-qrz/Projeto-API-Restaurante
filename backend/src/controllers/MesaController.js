import { createCrudController } from './createCrudController.js';
import { mesaService } from '../services/MesaService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/AppError.js';

export const mesaController = {
  ...createCrudController(mesaService),
  update: asyncHandler(async (req, res) => {
    if (req.user?.role === 'GARCOM') {
      const fields = Object.keys(req.body || {});
      if (
        fields.length !== 1 ||
        fields[0] !== 'status' ||
        req.body.status !== 'OCUPADA'
      ) {
        throw new AppError(
          'Garcons so podem marcar uma mesa como ocupada ao abrir comanda',
          403
        );
      }
    }
    const mesa = await mesaService.update(
      Number(req.params.id),
      req.body,
      req.params
    );
    res.status(200).json(mesa);
  }),
};
