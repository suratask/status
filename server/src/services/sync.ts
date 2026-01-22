import { PrismaClient } from '@prisma/client';
import { TodoistService } from './todoist';
import { AppleRemindersService } from './apple';

const prisma = new PrismaClient();

export async function syncAllSources() {
  console.log('Starting sync for all sources...');

  try {
    const settings = await prisma.userSettings.findFirst();

    if (settings?.todoistToken) {
      await syncTodoist(settings.todoistToken);
    }

    if (settings?.appleCalDavUrl && settings?.appleUsername && settings?.applePassword) {
      await syncAppleReminders(
        settings.appleCalDavUrl,
        settings.appleUsername,
        settings.applePassword
      );
    }

    console.log('Sync completed successfully');
  } catch (error) {
    console.error('Sync failed:', error);
    throw error;
  }
}

async function syncTodoist(token: string) {
  console.log('Syncing Todoist...');
  const todoistService = new TodoistService(token);

  try {
    // Sync projects
    const projects = await todoistService.getProjects();
    for (const project of projects) {
      await prisma.project.upsert({
        where: {
          source_sourceId: {
            source: 'todoist',
            sourceId: project.id,
          },
        },
        update: {
          name: project.name,
          color: project.color,
        },
        create: {
          name: project.name,
          color: project.color,
          source: 'todoist',
          sourceId: project.id,
        },
      });
    }

    // Sync labels
    const labels = await todoistService.getLabels();
    for (const label of labels) {
      await prisma.label.upsert({
        where: {
          source_sourceId: {
            source: 'todoist',
            sourceId: label.id,
          },
        },
        update: {
          name: label.name,
          color: label.color,
        },
        create: {
          name: label.name,
          color: label.color,
          source: 'todoist',
          sourceId: label.id,
        },
      });
    }

    // Sync tasks
    const tasks = await todoistService.getTasks();
    for (const task of tasks) {
      const projectRecord = await prisma.project.findUnique({
        where: {
          source_sourceId: {
            source: 'todoist',
            sourceId: task.project_id,
          },
        },
      });

      const labelRecords = await Promise.all(
        task.labels.map((labelId) =>
          prisma.label.findUnique({
            where: {
              source_sourceId: {
                source: 'todoist',
                sourceId: labelId,
              },
            },
          })
        )
      );

      await prisma.reminder.upsert({
        where: {
          source_sourceId: {
            source: 'todoist',
            sourceId: task.id,
          },
        },
        update: {
          title: task.content,
          description: task.description || undefined,
          completed: task.completed,
          priority: TodoistService.convertPriority(task.priority),
          dueDate: task.due?.date ? new Date(task.due.date) : undefined,
          dueTime: task.due?.datetime ? new Date(task.due.datetime) : undefined,
          projectId: projectRecord?.id,
          labels: {
            set: labelRecords.filter((l) => l !== null).map((l) => ({ id: l!.id })),
          },
        },
        create: {
          title: task.content,
          description: task.description || undefined,
          completed: task.completed,
          priority: TodoistService.convertPriority(task.priority),
          dueDate: task.due?.date ? new Date(task.due.date) : undefined,
          dueTime: task.due?.datetime ? new Date(task.due.datetime) : undefined,
          source: 'todoist',
          sourceId: task.id,
          projectId: projectRecord?.id,
          labels: {
            connect: labelRecords.filter((l) => l !== null).map((l) => ({ id: l!.id })),
          },
        },
      });
    }

    // Update sync status
    await prisma.syncStatus.upsert({
      where: { source: 'todoist' },
      update: { lastSyncAt: new Date() },
      create: {
        source: 'todoist',
        lastSyncAt: new Date(),
      },
    });

    console.log(`Synced ${tasks.length} tasks from Todoist`);
  } catch (error) {
    console.error('Todoist sync error:', error);
    throw error;
  }
}

async function syncAppleReminders(
  serverUrl: string,
  username: string,
  password: string
) {
  console.log('Syncing Apple Reminders...');
  const appleService = new AppleRemindersService(serverUrl, username, password);

  try {
    const reminders = await appleService.getReminders();

    for (const reminder of reminders) {
      const isCompleted = reminder.status === 'COMPLETED';
      const priority = reminder.priority
        ? AppleRemindersService.convertPriority(reminder.priority)
        : 1;

      await prisma.reminder.upsert({
        where: {
          source_sourceId: {
            source: 'apple',
            sourceId: reminder.uid,
          },
        },
        update: {
          title: reminder.summary,
          description: reminder.description,
          completed: isCompleted,
          priority,
          dueDate: reminder.due ? new Date(reminder.due) : undefined,
          recurring: reminder.rrule,
        },
        create: {
          title: reminder.summary,
          description: reminder.description,
          completed: isCompleted,
          priority,
          dueDate: reminder.due ? new Date(reminder.due) : undefined,
          source: 'apple',
          sourceId: reminder.uid,
          recurring: reminder.rrule,
        },
      });
    }

    // Update sync status
    await prisma.syncStatus.upsert({
      where: { source: 'apple' },
      update: { lastSyncAt: new Date() },
      create: {
        source: 'apple',
        lastSyncAt: new Date(),
      },
    });

    console.log(`Synced ${reminders.length} reminders from Apple`);
  } catch (error) {
    console.error('Apple Reminders sync error:', error);
    throw error;
  }
}

export { syncTodoist, syncAppleReminders };
