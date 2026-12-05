import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import { connectDB } from './lib/mongoose';
import authRouter from './routes/auth';
import adminRouter from './routes/admin';
import teacherRouter from './routes/teacher';
import studentRouter from './routes/student';

const app = express();

// Allow multiple origins: local dev + Vercel production
const allowedOrigins = [
  'http://localhost:5173',
  'https://infaq-stu.vercel.app',
  process.env.FRONTEND_URL || '',
].filter(Boolean);

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({
  origin: (origin, callback) => {
    // allow requests with no origin (mobile apps, curl, etc.)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error(`CORS blocked: ${origin}`));
  },
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'Too many login attempts, please try again later.' },
});

app.use('/auth/login', loginLimiter);
app.use('/auth', authRouter);
app.use('/admin', adminRouter);
app.use('/teacher', teacherRouter);
app.use('/student', studentRouter);

// Health check
app.get('/', (_req, res) => res.json({ status: 'ok', app: 'Infaq Jemma API' }));

app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

// Connect DB once and export app for Vercel serverless
let isConnected = false;
const ensureDB = async () => {
  if (!isConnected) {
    await connectDB();
    isConnected = true;
  }
};

// For local dev
if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 4000;
  ensureDB().then(() => {
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  });
}

// Wrap app to ensure DB is connected on each Vercel invocation
const handler = async (req: any, res: any) => {
  await ensureDB();
  app(req, res);
};

export default handler;
