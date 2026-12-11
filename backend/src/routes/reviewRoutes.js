import { Router } from 'express';
import { generateDrafts, logReviewCopied } from '../controllers/reviewController.js';
import { reviewRateLimit } from '../middleware/rateLimits.js';

const router = Router();

router.post('/generate', reviewRateLimit, generateDrafts);
router.post('/copied', reviewRateLimit, logReviewCopied);

export default router;
