import { Router } from 'express';
import { deleteShop, getShop, getShops, postShop, updateShop } from '../controllers/shopController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);
router.get('/', getShops);
router.post('/', postShop);
router.get('/:slug', getShop);
router.put('/:slug', updateShop);
router.delete('/:slug', requireRole('admin'), deleteShop);

export default router;
