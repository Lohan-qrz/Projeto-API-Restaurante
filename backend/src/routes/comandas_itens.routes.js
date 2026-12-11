import { Router } from 'express';
import { comandaItemController } from '../controllers/ComandaItemController.js';
import { authorize } from '../middlewares/auth.js';

const router = Router({ mergeParams: true });

router.get('/', comandaItemController.list);
router.get('/:itemId', comandaItemController.findById);
router.post(
  '/',
  authorize('ADMIN', 'GERENTE', 'GARCOM'),
  comandaItemController.create
);
router.patch(
  '/:itemId',
  authorize('ADMIN', 'GERENTE', 'GARCOM'),
  comandaItemController.update
);
router.delete(
  '/:itemId',
  authorize('ADMIN', 'GERENTE', 'GARCOM'),
  comandaItemController.delete
);

export default router;
