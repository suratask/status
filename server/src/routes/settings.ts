import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// Get settings
router.get('/', async (req, res) => {
  try {
    let settings = await prisma.userSettings.findFirst();

    if (!settings) {
      // Create default settings
      settings = await prisma.userSettings.create({
        data: {},
      });
    }

    // Don't send sensitive data to client
    const publicSettings = {
      id: settings.id,
      syncInterval: settings.syncInterval,
      defaultView: settings.defaultView,
      theme: settings.theme,
      notificationsEnabled: settings.notificationsEnabled,
      hasTodoistToken: !!settings.todoistToken,
      hasAppleCredentials: !!(settings.appleCalDavUrl && settings.appleUsername && settings.applePassword),
    };

    res.json(publicSettings);
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

// Update settings
router.put('/', async (req, res) => {
  try {
    const {
      todoistToken,
      appleCalDavUrl,
      appleUsername,
      applePassword,
      syncInterval,
      defaultView,
      theme,
      notificationsEnabled,
    } = req.body;

    let settings = await prisma.userSettings.findFirst();

    const updateData: any = {};

    if (todoistToken !== undefined) updateData.todoistToken = todoistToken;
    if (appleCalDavUrl !== undefined) updateData.appleCalDavUrl = appleCalDavUrl;
    if (appleUsername !== undefined) updateData.appleUsername = appleUsername;
    if (applePassword !== undefined) updateData.applePassword = applePassword;
    if (syncInterval !== undefined) updateData.syncInterval = syncInterval;
    if (defaultView !== undefined) updateData.defaultView = defaultView;
    if (theme !== undefined) updateData.theme = theme;
    if (notificationsEnabled !== undefined) updateData.notificationsEnabled = notificationsEnabled;

    if (settings) {
      settings = await prisma.userSettings.update({
        where: { id: settings.id },
        data: updateData,
      });
    } else {
      settings = await prisma.userSettings.create({
        data: updateData,
      });
    }

    // Return public settings only
    const publicSettings = {
      id: settings.id,
      syncInterval: settings.syncInterval,
      defaultView: settings.defaultView,
      theme: settings.theme,
      notificationsEnabled: settings.notificationsEnabled,
      hasTodoistToken: !!settings.todoistToken,
      hasAppleCredentials: !!(settings.appleCalDavUrl && settings.appleUsername && settings.applePassword),
    };

    res.json(publicSettings);
  } catch (error) {
    console.error('Error updating settings:', error);
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

export default router;
