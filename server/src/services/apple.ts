import { createDAVClient, DAVCalendar, DAVCalendarObject } from 'tsdav';
import { AppleReminder } from '../types';

export class AppleRemindersService {
  private client: any;
  private serverUrl: string;
  private credentials: {
    username: string;
    password: string;
  };

  constructor(serverUrl: string, username: string, password: string) {
    this.serverUrl = serverUrl;
    this.credentials = { username, password };
  }

  async connect() {
    this.client = await createDAVClient({
      serverUrl: this.serverUrl,
      credentials: this.credentials,
      authMethod: 'Basic',
      defaultAccountType: 'caldav',
    });
  }

  async getCalendars(): Promise<DAVCalendar[]> {
    if (!this.client) await this.connect();
    const calendars = await this.client.fetchCalendars();
    // Filter for reminder/todo lists
    return calendars.filter((cal: any) =>
      cal.components?.includes('VTODO')
    );
  }

  async getReminders(): Promise<AppleReminder[]> {
    if (!this.client) await this.connect();

    const calendars = await this.getCalendars();
    const allReminders: AppleReminder[] = [];

    for (const calendar of calendars) {
      try {
        const objects = await this.client.fetchCalendarObjects({
          calendar,
          objectType: 'VTODO',
        });

        for (const obj of objects) {
          const reminder = this.parseVTODO(obj.data);
          if (reminder) {
            allReminders.push(reminder);
          }
        }
      } catch (error) {
        console.error(`Error fetching reminders from calendar ${calendar.displayName}:`, error);
      }
    }

    return allReminders;
  }

  async createReminder(
    calendarUrl: string,
    reminder: {
      summary: string;
      description?: string;
      priority?: number;
      due?: string;
      status?: string;
    }
  ): Promise<void> {
    if (!this.client) await this.connect();

    const vtodo = this.buildVTODO(reminder);
    const uid = this.generateUID();

    await this.client.createCalendarObject({
      calendar: { url: calendarUrl },
      filename: `${uid}.ics`,
      iCalString: vtodo,
    });
  }

  async updateReminder(
    calendarUrl: string,
    reminderUrl: string,
    updates: {
      summary?: string;
      description?: string;
      priority?: number;
      due?: string;
      status?: string;
    }
  ): Promise<void> {
    if (!this.client) await this.connect();

    // Fetch existing reminder
    const existingObj = await this.client.fetchCalendarObject({
      url: reminderUrl,
    });

    const updatedVTODO = this.updateVTODO(existingObj.data, updates);

    await this.client.updateCalendarObject({
      calendarObject: {
        url: reminderUrl,
        data: updatedVTODO,
        etag: existingObj.etag,
      },
    });
  }

  async deleteReminder(reminderUrl: string): Promise<void> {
    if (!this.client) await this.connect();

    await this.client.deleteCalendarObject({
      calendarObject: { url: reminderUrl },
    });
  }

  private parseVTODO(icalString: string): AppleReminder | null {
    try {
      const lines = icalString.split('\n');
      const reminder: any = {};

      for (const line of lines) {
        const [key, ...valueParts] = line.split(':');
        const value = valueParts.join(':').trim();

        if (key.startsWith('UID')) {
          reminder.uid = value;
        } else if (key.startsWith('SUMMARY')) {
          reminder.summary = value;
        } else if (key.startsWith('DESCRIPTION')) {
          reminder.description = value;
        } else if (key.startsWith('STATUS')) {
          reminder.status = value;
        } else if (key.startsWith('PRIORITY')) {
          reminder.priority = parseInt(value);
        } else if (key.startsWith('DUE')) {
          reminder.due = value;
        } else if (key.startsWith('DTSTART')) {
          reminder.dtstart = value;
        } else if (key.startsWith('COMPLETED')) {
          reminder.completed = value;
        } else if (key.startsWith('CREATED')) {
          reminder.created = value;
        } else if (key.startsWith('LAST-MODIFIED')) {
          reminder['last-modified'] = value;
        } else if (key.startsWith('RRULE')) {
          reminder.rrule = value;
        } else if (key.startsWith('CATEGORIES')) {
          reminder.categories = value.split(',').map((c: string) => c.trim());
        }
      }

      return reminder.uid ? reminder : null;
    } catch (error) {
      console.error('Error parsing VTODO:', error);
      return null;
    }
  }

  private buildVTODO(reminder: {
    summary: string;
    description?: string;
    priority?: number;
    due?: string;
    status?: string;
  }): string {
    const uid = this.generateUID();
    const now = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

    let vtodo = 'BEGIN:VCALENDAR\n';
    vtodo += 'VERSION:2.0\n';
    vtodo += 'PRODID:-//Unified Reminders//EN\n';
    vtodo += 'BEGIN:VTODO\n';
    vtodo += `UID:${uid}\n`;
    vtodo += `DTSTAMP:${now}\n`;
    vtodo += `SUMMARY:${reminder.summary}\n`;

    if (reminder.description) {
      vtodo += `DESCRIPTION:${reminder.description}\n`;
    }

    if (reminder.priority) {
      vtodo += `PRIORITY:${reminder.priority}\n`;
    }

    if (reminder.due) {
      vtodo += `DUE:${reminder.due}\n`;
    }

    vtodo += `STATUS:${reminder.status || 'NEEDS-ACTION'}\n`;
    vtodo += 'END:VTODO\n';
    vtodo += 'END:VCALENDAR\n';

    return vtodo;
  }

  private updateVTODO(existingVTODO: string, updates: any): string {
    // Simple implementation - in production, use a proper iCal parser
    let updated = existingVTODO;

    if (updates.summary) {
      updated = updated.replace(/SUMMARY:.*\n/, `SUMMARY:${updates.summary}\n`);
    }

    if (updates.description) {
      if (updated.includes('DESCRIPTION:')) {
        updated = updated.replace(/DESCRIPTION:.*\n/, `DESCRIPTION:${updates.description}\n`);
      } else {
        updated = updated.replace('END:VTODO', `DESCRIPTION:${updates.description}\nEND:VTODO`);
      }
    }

    if (updates.status) {
      updated = updated.replace(/STATUS:.*\n/, `STATUS:${updates.status}\n`);
    }

    if (updates.priority !== undefined) {
      if (updated.includes('PRIORITY:')) {
        updated = updated.replace(/PRIORITY:.*\n/, `PRIORITY:${updates.priority}\n`);
      } else {
        updated = updated.replace('END:VTODO', `PRIORITY:${updates.priority}\nEND:VTODO`);
      }
    }

    return updated;
  }

  private generateUID(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}@unified-reminders`;
  }

  // Convert Apple priority (0-9, 0=undefined, 1=high, 9=low) to our priority (1-4)
  static convertPriority(applePriority: number): number {
    if (applePriority === 0) return 1; // undefined -> low
    if (applePriority <= 2) return 4; // high -> urgent
    if (applePriority <= 5) return 3; // medium-high -> high
    if (applePriority <= 7) return 2; // medium -> medium
    return 1; // low -> low
  }

  static convertPriorityToApple(priority: number): number {
    switch (priority) {
      case 4: return 1; // urgent -> high
      case 3: return 4; // high -> medium-high
      case 2: return 6; // medium -> medium
      case 1: return 8; // low -> low
      default: return 0;
    }
  }
}
