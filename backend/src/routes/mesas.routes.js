import { Router } from 'express';
import { mesaController } from '../controllers/MesaController.js';
import { authorize } from '../middlewares/auth.js';

const router = Router();

router.get('/', mesaController.list);
router.get('/:id', mesaController.findById);
router.post('/', authorize('ADMIN', 'GERENTE'), mesaController.create);
router.patch(
  '/:id',
  authorize('ADMIN', 'GERENTE', 'GARCOM'),
  mesaController.update
);
router.delete('/:id', authorize('ADMIN'), mesaController.delete);

export default router;
