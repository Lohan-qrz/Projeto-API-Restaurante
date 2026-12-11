import { Router } from 'express';
import { pedidoController } from '../controllers/PedidoController.js';
import { authorize } from '../middlewares/auth.js';

const router = Router();

router.get('/', pedidoController.list);
router.get('/:id', pedidoController.findById);
router.post(
  '/',
  authorize('ADMIN', 'GERENTE', 'GARCOM'),
  pedidoController.create
);
router.put(
  '/:id',
  authorize('ADMIN', 'GERENTE', 'GARCOM', 'CAIXA', 'COZINHEIRO'),
  pedidoController.update
);
router.patch(
  '/:id',
  authorize('ADMIN', 'GERENTE', 'GARCOM', 'CAIXA', 'COZINHEIRO'),
  pedidoController.update
);
router.delete('/:id', authorize('ADMIN'), pedidoController.delete);

export default router;
