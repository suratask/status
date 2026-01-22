import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { syncAllSources, syncTodoist, syncAppleReminders } from '../services/sync';

const router = Router();
const prisma = new PrismaClient();

// Trigger manual sync for all sources
router.post('/all', async (req, res) => {
  try {
    await syncAllSources();
    res.json({ message: 'Sync completed successfully' });
  } catch (error) {
    console.error('Sync error:', error);
    res.status(500).json({ error: 'Sync failed' });
  }
});

// Trigger manual sync for Todoist
router.post('/todoist', async (req, res) => {
  try {
    const settings = await prisma.userSettings.findFirst();

    if (!settings?.todoistToken) {
      return res.status(400).json({ error: 'Todoist token not configured' });
    }

    await syncTodoist(settings.todoistToken);
    res.json({ message: 'Todoist sync completed successfully' });
  } catch (error) {
    console.error('Todoist sync error:', error);
    res.status(500).json({ error: 'Todoist sync failed' });
  }
});

// Trigger manual sync for Apple Reminders
router.post('/apple', async (req, res) => {
  try {
    const settings = await prisma.userSettings.findFirst();

    if (!settings?.appleCalDavUrl || !settings?.appleUsername || !settings?.applePassword) {
      return res.status(400).json({ error: 'Apple Reminders not configured' });
    }

    await syncAppleReminders(
      settings.appleCalDavUrl,
      settings.appleUsername,
      settings.applePassword
    );
    res.json({ message: 'Apple Reminders sync completed successfully' });
  } catch (error) {
    console.error('Apple sync error:', error);
    res.status(500).json({ error: 'Apple Reminders sync failed' });
  }
});

// Get sync status
router.get('/status', async (req, res) => {
  try {
    const statuses = await prisma.syncStatus.findMany();
    res.json(statuses);
  } catch (error) {
    console.error('Error fetching sync status:', error);
    res.status(500).json({ error: 'Failed to fetch sync status' });
  }
});

export default router;
