import { Router } from 'express';
import { usuarioController } from '../controllers/UsuarioController.js';
import { authenticate, authorize } from '../middlewares/auth.js';

const router = Router();

router.post(
  '/register',
  authenticate,
  authorize('ADMIN'),
  usuarioController.register
);
router.post('/login', usuarioController.login);
router.get('/me', authenticate, usuarioController.me);

export default router;
