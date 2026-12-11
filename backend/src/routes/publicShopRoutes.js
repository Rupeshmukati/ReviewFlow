import { Router } from 'express';
import { getPublicShop, redirectToPublicShop } from '../controllers/publicShopController.js';
import { publicReadRateLimit } from '../middleware/rateLimits.js';

const router = Router();

router.get('/r/:slug', publicReadRateLimit, redirectToPublicShop);
router.get('/api/public/shops/:slug', publicReadRateLimit, getPublicShop);

export default router;
