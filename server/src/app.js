import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import authRoutes from './routes/auth.routes.js';
import boardRoutes from './routes/board.routes.js';
import listRoutes from './routes/list.routes.js';
import cardRoutes from './routes/card.routes.js';

const app = express();
const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173';
app.disable('x-powered-by');
app.use(cors({ origin: allowedOrigin, credentials: true }));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && req.headers.origin && req.headers.origin !== allowedOrigin) return res.status(403).json({ message: 'Origin not allowed' });
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && req.headers.origin && !req.is('application/json')) return res.status(415).json({ message: 'JSON required' });
  next();
});
app.use('/api/auth', authRoutes);
app.use('/api/boards', boardRoutes);
app.use('/api/lists', listRoutes);
app.use('/api/cards', cardRoutes);
app.get('/api/health', (req, res) => res.json({ success: true, message: 'TaskFlow API is running!' }));
app.use('/api', (req, res) => res.status(404).json({ message: 'Endpoint not found' }));
if (process.env.NODE_ENV === 'production') {
  const dist = fileURLToPath(new URL('../../client/dist/', import.meta.url));
  app.use(express.static(dist));
  app.get('/{*path}', (req, res) => res.sendFile(path.join(dist, 'index.html')));
}
app.use((err, req, res, next) => { console.error(err.message); res.status(err.status || 500).json({ message: 'Request failed' }); });
export default app;
