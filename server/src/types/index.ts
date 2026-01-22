export interface TodoistTask {
  id: string;
  content: string;
  description: string;
  completed: boolean;
  priority: number;
  due?: {
    date: string;
    datetime?: string;
    recurring?: boolean;
    string: string;
  };
  project_id: string;
  labels: string[];
  created_at: string;
  updated_at: string;
}

export interface TodoistProject {
  id: string;
  name: string;
  color: string;
  is_favorite: boolean;
}

export interface TodoistLabel {
  id: string;
  name: string;
  color: string;
}

export interface AppleReminder {
  uid: string;
  summary: string;
  description?: string;
  status: 'NEEDS-ACTION' | 'COMPLETED' | 'IN-PROCESS' | 'CANCELLED';
  priority?: number;
  due?: string;
  dtstart?: string;
  completed?: string;
  created?: string;
  'last-modified'?: string;
  rrule?: string;
  categories?: string[];
}

export interface UnifiedReminder {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: number;
  dueDate?: Date;
  dueTime?: Date;
  source: 'todoist' | 'apple' | 'local';
  sourceId?: string;
  projectId?: string;
  labels?: string[];
  recurring?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateReminderDto {
  title: string;
  description?: string;
  priority?: number;
  dueDate?: string;
  dueTime?: string;
  projectId?: string;
  labels?: string[];
  source: 'todoist' | 'apple' | 'local';
}

export interface UpdateReminderDto {
  title?: string;
  description?: string;
  completed?: boolean;
  priority?: number;
  dueDate?: string;
  dueTime?: string;
  projectId?: string;
  labels?: string[];
}
