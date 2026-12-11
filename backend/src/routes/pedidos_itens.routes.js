import { Router } from 'express';
import { pedidoItemController } from '../controllers/PedidoItemController.js';
import { authorize } from '../middlewares/auth.js';

const router = Router({ mergeParams: true });

router.get('/', pedidoItemController.list);
router.get('/:itemId', pedidoItemController.findById);
router.post(
  '/',
  authorize('ADMIN', 'GERENTE', 'GARCOM'),
  pedidoItemController.create
);
router.patch(
  '/:itemId',
  authorize('ADMIN', 'GERENTE', 'GARCOM'),
  pedidoItemController.update
);
router.delete(
  '/:itemId',
  authorize('ADMIN', 'GERENTE', 'GARCOM'),
  pedidoItemController.delete
);

export default router;
