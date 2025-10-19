import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { config } from './config.js';
import { migrate } from './migrate.js';
import { seedDefaults } from './seed/seed.js';
import authRouter from './routes/auth.js';
import warehousesRouter from './routes/warehouses.js';
import shipmentsRouter from './routes/shipments.js';
import paymentsRouter from './routes/payments.js';
import invoicesRouter from './routes/invoices.js';
import reportsRouter from './routes/reports.js';
import irrigationRouter from './routes/irrigation.js';
import soilRouter from './routes/soil.js';
import adminRouter from './routes/admin.js';
import rentalsRouter from './routes/rentals.js';
import { scheduleJobs } from './jobs/scheduler.js';
import { errorHandler } from './utils/errorHandler.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: config.corsOrigin, credentials: false }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));
app.use(rateLimit({ windowMs: 60_000, max: 120 }));

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRouter);
app.use('/api/warehouses', warehousesRouter);
app.use('/api/shipments', shipmentsRouter);
app.use('/api/payments', paymentsRouter);
app.use('/api/invoices', invoicesRouter);
app.use('/api/reports', reportsRouter);
app.use('/api/irrigation', irrigationRouter);
app.use('/api/soil', soilRouter);
app.use('/api/admin', adminRouter);
app.use('/api/rentals', rentalsRouter);

app.use(errorHandler);

async function start() {
  await migrate();
  await seedDefaults();
  scheduleJobs();
  app.listen(config.port, () => {
    console.log(`SmartFarm backend listening on :${config.port}`);
  });
}

start().catch((e) => {
  console.error('Failed to start server', e);
  process.exit(1);
});
