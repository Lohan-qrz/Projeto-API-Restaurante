import { Router } from 'express';
import { usuarioController } from '../controllers/UsuarioController.js';
import { authenticate, authorize } from '../middlewares/auth.js';

const router = Router();

router.use(authenticate);
router.get('/', authorize('ADMIN', 'GERENTE'), usuarioController.list);
router.get('/:id', authorize('ADMIN', 'GERENTE'), usuarioController.findById);
router.post('/', authorize('ADMIN'), usuarioController.register);
router.put('/:id', authorize('ADMIN', 'GERENTE'), usuarioController.update);
router.patch('/:id', authorize('ADMIN', 'GERENTE'), usuarioController.update);
router.delete('/:id', authorize('ADMIN'), usuarioController.delete);

export default router;
