import { Router } from 'express';
import { comandaController } from '../controllers/ComandaController.js';
import { authorize } from '../middlewares/auth.js';

const router = Router();

router.get('/', comandaController.list);
router.get('/:id', comandaController.findById);
router.post(
  '/',
  authorize('ADMIN', 'GERENTE', 'GARCOM'),
  comandaController.create
);
router.get('/:id/resumo', comandaController.summary);
router.post(
  '/:id/enviar-cozinha',
  authorize('ADMIN', 'GERENTE', 'GARCOM'),
  comandaController.sendToKitchen
);
router.post(
  '/:id/fechar',
  authorize('ADMIN', 'GERENTE', 'GARCOM'),
  comandaController.close
);
router.patch('/:id', authorize('ADMIN', 'GERENTE'), comandaController.update);
router.delete('/:id', authorize('ADMIN'), comandaController.delete);

export default router;
