import { Router } from 'express';
import { currentUser, login, logout } from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { loginRateLimit } from '../middleware/rateLimits.js';

const router = Router();

router.post('/login', loginRateLimit, login);
router.post('/logout', authenticate, logout);
router.get('/me', authenticate, currentUser);

export default router;
