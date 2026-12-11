import { rateLimit } from 'express-rate-limit';

function createLimiter(limit, message) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: message }
  });
}

export const loginRateLimit = createLimiter(10, 'Too many login attempts. Try again later.');
export const publicReadRateLimit = createLimiter(120, 'Too many requests. Try again later.');
export const reviewRateLimit = createLimiter(20, 'Too many draft requests. Try again later.');
