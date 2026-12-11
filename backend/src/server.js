import 'dotenv/config';
import app from './app.js';
import { connectDatabase } from './config/database.js';

const port = Number(process.env.PORT) || 4000;
const host = process.env.HOST || (process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1');

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be set to at least 32 characters.');
}

const server = app.listen(port, host, () => {
  console.log(`Business Review Flow API listening on ${host}:${port}`);
});

server.once('error', (error) => {
  console.error(`Backend startup failed: ${error.message}`);
  process.exitCode = 1;
});

connectDatabase().catch((error) => {
  console.error(`Backend startup failed: ${error.message}`);
  server.close(() => {
    process.exit(1);
  });
});
