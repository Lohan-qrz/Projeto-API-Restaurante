import { Router } from 'express';
import { categoriaController } from '../controllers/CategoriaController.js';
import { authorize } from '../middlewares/auth.js';

const router = Router();

router.get('/', categoriaController.list);
router.get('/:id', categoriaController.findById);
router.post('/', authorize('ADMIN', 'GERENTE'), categoriaController.create);
router.put('/:id', authorize('ADMIN', 'GERENTE'), categoriaController.update);
router.delete('/:id', authorize('ADMIN'), categoriaController.delete);

export default router;
