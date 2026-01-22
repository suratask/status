import { create } from 'zustand';

interface AppState {
  theme: 'light' | 'dark' | 'system';
  setTheme: (theme: 'light' | 'dark' | 'system') => void;

  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;

  currentView: 'all' | 'today' | 'upcoming' | 'project' | 'calendar';
  setCurrentView: (view: 'all' | 'today' | 'upcoming' | 'project' | 'calendar') => void;

  selectedProjectId: string | null;
  setSelectedProjectId: (id: string | null) => void;
}

export const useStore = create<AppState>((set) => ({
  theme: 'system',
  setTheme: (theme) => {
    set({ theme });
    // Apply theme to document
    if (theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  },

  sidebarOpen: true,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  currentView: 'all',
  setCurrentView: (view) => set({ currentView: view }),

  selectedProjectId: null,
  setSelectedProjectId: (id) => set({ selectedProjectId: id }),
}));
