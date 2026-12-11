import { Router } from 'express';
import { produtoController } from '../controllers/ProdutoController.js';
import { authorize } from '../middlewares/auth.js';

const router = Router();

router.get('/', produtoController.list);
router.get('/:id', produtoController.findById);
router.post('/', authorize('ADMIN', 'GERENTE'), produtoController.create);
router.put('/:id', authorize('ADMIN', 'GERENTE'), produtoController.update);
router.patch('/:id', authorize('ADMIN', 'GERENTE'), produtoController.update);
router.delete('/:id', authorize('ADMIN'), produtoController.delete);

export default router;
