import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cron from 'node-cron';
import remindersRouter from './routes/reminders';
import projectsRouter from './routes/projects';
import labelsRouter from './routes/labels';
import syncRouter from './routes/sync';
import settingsRouter from './routes/settings';
import { syncAllSources } from './services/sync';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/reminders', remindersRouter);
app.use('/api/projects', projectsRouter);
app.use('/api/labels', labelsRouter);
app.use('/api/sync', syncRouter);
app.use('/api/settings', settingsRouter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Background sync - every 5 minutes
cron.schedule('*/5 * * * *', async () => {
  console.log('Running scheduled sync...');
  try {
    await syncAllSources();
  } catch (error) {
    console.error('Scheduled sync failed:', error);
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📝 API available at http://localhost:${PORT}/api`);
});

export default app;
