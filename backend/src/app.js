import cors from 'cors';
import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import mongoose from 'mongoose';
import authRoutes from './routes/authRoutes.js';
import publicShopRoutes from './routes/publicShopRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import shopRoutes from './routes/shopRoutes.js';

const app = express();
const frontendUrl = process.env.FRONTEND_URL || 'http://127.0.0.1:5173';

app.set('trust proxy', process.env.TRUST_PROXY === '1' ? 1 : false);
app.use(helmet());
app.use(cors({ origin: frontendUrl, credentials: true }));
app.use(express.json({ limit: '32kb' }));
app.use(cookieParser());

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
});

app.use('/api/auth', authRoutes);
app.use(publicShopRoutes);
app.use('/api/shops', shopRoutes);
app.use('/api/reviews', reviewRoutes);

app.use((error, _request, response, _next) => {
  console.error(error);
  response.status(error.status || 500).json({
    error: error.status ? error.message : 'An unexpected server error occurred.'
  });
});

export default app;
