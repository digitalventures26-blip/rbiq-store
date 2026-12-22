import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import routes from './routes/index.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import { initModels } from './models/index.js';

const app = express();

if (env.isProd) app.set('trust proxy', 1); // behind Render's proxy, so rate limits see real client IPs

app.use(helmet());
app.use(cors({ origin: env.clientUrls }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 600, standardHeaders: true, legacyHeaders: false }));

// NOTE (Stage 9): the Razorpay webhook route must be mounted BEFORE this line with express.raw(),
// because signature verification needs the unparsed request body.
app.use(express.json({ limit: '100kb' }));

app.use('/api', routes);
app.use(notFound);
app.use(errorHandler);

async function start() {
  try {
    await connectDB();
    await initModels();
    app.listen(env.port, () => console.log(`API running on http://localhost:${env.port}`));
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();