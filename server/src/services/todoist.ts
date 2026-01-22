import axios from 'axios';
import { TodoistTask, TodoistProject, TodoistLabel } from '../types';

const TODOIST_API_URL = 'https://api.todoist.com/rest/v2';

export class TodoistService {
  private token: string;

  constructor(token: string) {
    this.token = token;
  }

  private getHeaders() {
    return {
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    };
  }

  async getTasks(): Promise<TodoistTask[]> {
    try {
      const response = await axios.get(`${TODOIST_API_URL}/tasks`, {
        headers: this.getHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching Todoist tasks:', error);
      throw error;
    }
  }

  async getTask(taskId: string): Promise<TodoistTask> {
    const response = await axios.get(`${TODOIST_API_URL}/tasks/${taskId}`, {
      headers: this.getHeaders(),
    });
    return response.data;
  }

  async createTask(task: {
    content: string;
    description?: string;
    project_id?: string;
    due_string?: string;
    due_date?: string;
    due_datetime?: string;
    priority?: number;
    labels?: string[];
  }): Promise<TodoistTask> {
    const response = await axios.post(`${TODOIST_API_URL}/tasks`, task, {
      headers: this.getHeaders(),
    });
    return response.data;
  }

  async updateTask(
    taskId: string,
    updates: {
      content?: string;
      description?: string;
      due_string?: string;
      due_date?: string;
      due_datetime?: string;
      priority?: number;
      labels?: string[];
    }
  ): Promise<TodoistTask> {
    const response = await axios.post(
      `${TODOIST_API_URL}/tasks/${taskId}`,
      updates,
      {
        headers: this.getHeaders(),
      }
    );
    return response.data;
  }

  async closeTask(taskId: string): Promise<void> {
    await axios.post(
      `${TODOIST_API_URL}/tasks/${taskId}/close`,
      {},
      {
        headers: this.getHeaders(),
      }
    );
  }

  async reopenTask(taskId: string): Promise<void> {
    await axios.post(
      `${TODOIST_API_URL}/tasks/${taskId}/reopen`,
      {},
      {
        headers: this.getHeaders(),
      }
    );
  }

  async deleteTask(taskId: string): Promise<void> {
    await axios.delete(`${TODOIST_API_URL}/tasks/${taskId}`, {
      headers: this.getHeaders(),
    });
  }

  async getProjects(): Promise<TodoistProject[]> {
    const response = await axios.get(`${TODOIST_API_URL}/projects`, {
      headers: this.getHeaders(),
    });
    return response.data;
  }

  async getLabels(): Promise<TodoistLabel[]> {
    const response = await axios.get(`${TODOIST_API_URL}/labels`, {
      headers: this.getHeaders(),
    });
    return response.data;
  }

  // Convert Todoist priority (1-4) to our priority (1-4)
  // Todoist: 1=normal, 2=high, 3=very high, 4=urgent
  static convertPriority(todoistPriority: number): number {
    return todoistPriority;
  }

  static convertPriorityToTodoist(priority: number): number {
    return priority;
  }
}
