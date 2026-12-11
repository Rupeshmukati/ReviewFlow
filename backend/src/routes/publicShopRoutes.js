import { Router } from 'express';
import { getPublicShop } from '../controllers/publicShopController.js';
import { publicReadRateLimit } from '../middleware/rateLimits.js';

const router = Router();

router.get('/api/public/shops/:slug', publicReadRateLimit, getPublicShop);

export default router;
