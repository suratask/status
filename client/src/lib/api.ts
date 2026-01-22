import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Types
export interface Reminder {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: number;
  dueDate?: string;
  dueTime?: string;
  source: 'todoist' | 'apple' | 'local';
  sourceId: string;
  projectId?: string;
  project?: Project;
  labels?: Label[];
  recurring?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  name: string;
  color?: string;
  source: string;
  sourceId?: string;
  _count?: {
    reminders: number;
  };
}

export interface Label {
  id: string;
  name: string;
  color?: string;
  source: string;
  sourceId?: string;
}

export interface Settings {
  id: string;
  syncInterval: number;
  defaultView: string;
  theme: string;
  notificationsEnabled: boolean;
  hasTodoistToken: boolean;
  hasAppleCredentials: boolean;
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

// API functions
export const remindersApi = {
  getAll: (params?: {
    completed?: boolean;
    priority?: number;
    source?: string;
    projectId?: string;
    search?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) => api.get<Reminder[]>('/reminders', { params }),

  getById: (id: string) => api.get<Reminder>(`/reminders/${id}`),

  getToday: () => api.get<Reminder[]>('/reminders/filter/today'),

  getUpcoming: () => api.get<Reminder[]>('/reminders/filter/upcoming'),

  create: (data: CreateReminderDto) => api.post<Reminder>('/reminders', data),

  update: (id: string, data: UpdateReminderDto) => api.put<Reminder>(`/reminders/${id}`, data),

  delete: (id: string) => api.delete(`/reminders/${id}`),
};

export const projectsApi = {
  getAll: () => api.get<Project[]>('/projects'),

  getById: (id: string) => api.get<Project>(`/projects/${id}`),
};

export const labelsApi = {
  getAll: () => api.get<Label[]>('/labels'),
};

export const syncApi = {
  syncAll: () => api.post('/sync/all'),

  syncTodoist: () => api.post('/sync/todoist'),

  syncApple: () => api.post('/sync/apple'),

  getStatus: () => api.get('/sync/status'),
};

export const settingsApi = {
  get: () => api.get<Settings>('/settings'),

  update: (data: Partial<Settings>) => api.put<Settings>('/settings', data),
};

export default api;
