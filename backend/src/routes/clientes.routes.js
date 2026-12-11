import { Router } from 'express';
import { clienteController } from '../controllers/ClienteController.js';
import { authorize } from '../middlewares/auth.js';

const router = Router();

router.get('/', clienteController.list);
router.get('/:id', clienteController.findById);
router.post(
  '/',
  authorize('ADMIN', 'GERENTE', 'GARCOM', 'CAIXA'),
  clienteController.create
);
router.put(
  '/:id',
  authorize('ADMIN', 'GERENTE', 'GARCOM', 'CAIXA'),
  clienteController.update
);
router.patch(
  '/:id',
  authorize('ADMIN', 'GERENTE', 'GARCOM', 'CAIXA'),
  clienteController.update
);
router.delete('/:id', authorize('ADMIN', 'GERENTE'), clienteController.delete);

export default router;
