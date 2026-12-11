import { Router } from 'express';
import { enderecoController } from '../controllers/EnderecoController.js';
import { authorize } from '../middlewares/auth.js';

const router = Router();

router.get('/', enderecoController.list);
router.get('/:id', enderecoController.findById);
router.post(
  '/',
  authorize('ADMIN', 'GERENTE', 'GARCOM', 'CAIXA'),
  enderecoController.create
);
router.put(
  '/:id',
  authorize('ADMIN', 'GERENTE', 'GARCOM', 'CAIXA'),
  enderecoController.update
);
router.patch(
  '/:id',
  authorize('ADMIN', 'GERENTE', 'GARCOM', 'CAIXA'),
  enderecoController.update
);
router.delete('/:id', authorize('ADMIN', 'GERENTE'), enderecoController.delete);

export default router;
