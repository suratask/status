import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { TodoistService } from '../services/todoist';
import { AppleRemindersService } from '../services/apple';
import { CreateReminderDto, UpdateReminderDto } from '../types';

const router = Router();
const prisma = new PrismaClient();

// Get all reminders with filters
router.get('/', async (req, res) => {
  try {
    const {
      completed,
      priority,
      source,
      projectId,
      search,
      sortBy = 'dueDate',
      sortOrder = 'asc',
    } = req.query;

    const where: any = {};

    if (completed !== undefined) {
      where.completed = completed === 'true';
    }

    if (priority) {
      where.priority = parseInt(priority as string);
    }

    if (source) {
      where.source = source;
    }

    if (projectId) {
      where.projectId = projectId;
    }

    if (search) {
      where.OR = [
        { title: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    const reminders = await prisma.reminder.findMany({
      where,
      include: {
        project: true,
        labels: true,
      },
      orderBy: {
        [sortBy as string]: sortOrder,
      },
    });

    res.json(reminders);
  } catch (error) {
    console.error('Error fetching reminders:', error);
    res.status(500).json({ error: 'Failed to fetch reminders' });
  }
});

// Get a single reminder
router.get('/:id', async (req, res) => {
  try {
    const reminder = await prisma.reminder.findUnique({
      where: { id: req.params.id },
      include: {
        project: true,
        labels: true,
      },
    });

    if (!reminder) {
      return res.status(404).json({ error: 'Reminder not found' });
    }

    res.json(reminder);
  } catch (error) {
    console.error('Error fetching reminder:', error);
    res.status(500).json({ error: 'Failed to fetch reminder' });
  }
});

// Create a new reminder
router.post('/', async (req, res) => {
  try {
    const data: CreateReminderDto = req.body;

    // Create in source service if needed
    let sourceId: string | undefined;

    if (data.source === 'todoist') {
      const settings = await prisma.userSettings.findFirst();
      if (settings?.todoistToken) {
        const todoistService = new TodoistService(settings.todoistToken);
        const task = await todoistService.createTask({
          content: data.title,
          description: data.description,
          project_id: data.projectId,
          due_date: data.dueDate,
          priority: TodoistService.convertPriorityToTodoist(data.priority || 1),
        });
        sourceId = task.id;
      }
    } else if (data.source === 'apple') {
      // Apple Reminders creation would go here
      // This requires knowing which calendar to add to
    }

    // Create in local database
    const reminder = await prisma.reminder.create({
      data: {
        title: data.title,
        description: data.description,
        priority: data.priority || 1,
        dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
        dueTime: data.dueTime ? new Date(data.dueTime) : undefined,
        source: data.source || 'local',
        sourceId: sourceId || `local-${Date.now()}`,
        projectId: data.projectId,
        labels: data.labels
          ? {
              connect: data.labels.map((id) => ({ id })),
            }
          : undefined,
      },
      include: {
        project: true,
        labels: true,
      },
    });

    res.status(201).json(reminder);
  } catch (error) {
    console.error('Error creating reminder:', error);
    res.status(500).json({ error: 'Failed to create reminder' });
  }
});

// Update a reminder
router.put('/:id', async (req, res) => {
  try {
    const data: UpdateReminderDto = req.body;
    const reminder = await prisma.reminder.findUnique({
      where: { id: req.params.id },
    });

    if (!reminder) {
      return res.status(404).json({ error: 'Reminder not found' });
    }

    // Update in source service
    if (reminder.source === 'todoist') {
      const settings = await prisma.userSettings.findFirst();
      if (settings?.todoistToken && reminder.sourceId) {
        const todoistService = new TodoistService(settings.todoistToken);

        if (data.completed !== undefined && data.completed !== reminder.completed) {
          if (data.completed) {
            await todoistService.closeTask(reminder.sourceId);
          } else {
            await todoistService.reopenTask(reminder.sourceId);
          }
        }

        await todoistService.updateTask(reminder.sourceId, {
          content: data.title,
          description: data.description,
          due_date: data.dueDate,
          priority: data.priority
            ? TodoistService.convertPriorityToTodoist(data.priority)
            : undefined,
        });
      }
    }

    // Update in local database
    const updated = await prisma.reminder.update({
      where: { id: req.params.id },
      data: {
        title: data.title,
        description: data.description,
        completed: data.completed,
        priority: data.priority,
        dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
        dueTime: data.dueTime ? new Date(data.dueTime) : undefined,
        projectId: data.projectId,
        labels: data.labels
          ? {
              set: data.labels.map((id) => ({ id })),
            }
          : undefined,
      },
      include: {
        project: true,
        labels: true,
      },
    });

    res.json(updated);
  } catch (error) {
    console.error('Error updating reminder:', error);
    res.status(500).json({ error: 'Failed to update reminder' });
  }
});

// Delete a reminder
router.delete('/:id', async (req, res) => {
  try {
    const reminder = await prisma.reminder.findUnique({
      where: { id: req.params.id },
    });

    if (!reminder) {
      return res.status(404).json({ error: 'Reminder not found' });
    }

    // Delete from source service
    if (reminder.source === 'todoist' && reminder.sourceId) {
      const settings = await prisma.userSettings.findFirst();
      if (settings?.todoistToken) {
        const todoistService = new TodoistService(settings.todoistToken);
        await todoistService.deleteTask(reminder.sourceId);
      }
    }

    // Delete from local database
    await prisma.reminder.delete({
      where: { id: req.params.id },
    });

    res.status(204).send();
  } catch (error) {
    console.error('Error deleting reminder:', error);
    res.status(500).json({ error: 'Failed to delete reminder' });
  }
});

// Get today's reminders
router.get('/filter/today', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const reminders = await prisma.reminder.findMany({
      where: {
        completed: false,
        dueDate: {
          gte: today,
          lt: tomorrow,
        },
      },
      include: {
        project: true,
        labels: true,
      },
      orderBy: {
        priority: 'desc',
      },
    });

    res.json(reminders);
  } catch (error) {
    console.error('Error fetching today reminders:', error);
    res.status(500).json({ error: 'Failed to fetch reminders' });
  }
});

// Get upcoming reminders
router.get('/filter/upcoming', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);

    const reminders = await prisma.reminder.findMany({
      where: {
        completed: false,
        dueDate: {
          gte: today,
          lte: nextWeek,
        },
      },
      include: {
        project: true,
        labels: true,
      },
      orderBy: [
        { dueDate: 'asc' },
        { priority: 'desc' },
      ],
    });

    res.json(reminders);
  } catch (error) {
    console.error('Error fetching upcoming reminders:', error);
    res.status(500).json({ error: 'Failed to fetch reminders' });
  }
});

export default router;
