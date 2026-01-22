import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  CheckSquare,
  Calendar,
  Inbox,
  Sun,
  CalendarDays,
  FolderKanban,
  Settings as SettingsIcon,
} from 'lucide-react';
import { projectsApi } from '@/lib/api';
import { useStore } from '@/store/useStore';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';

export function Sidebar() {
  const { currentView, setCurrentView, selectedProjectId, setSelectedProjectId } = useStore();

  const { data: projects } = useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      const response = await projectsApi.getAll();
      return response.data;
    },
  });

  const views = [
    { id: 'all', label: 'All Tasks', icon: Inbox },
    { id: 'today', label: 'Today', icon: Sun },
    { id: 'upcoming', label: 'Upcoming', icon: CalendarDays },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
  ];

  const handleViewChange = (view: string) => {
    setCurrentView(view as any);
    setSelectedProjectId(null);
  };

  const handleProjectClick = (projectId: string) => {
    setSelectedProjectId(projectId);
    setCurrentView('project');
  };

  return (
    <div className="w-64 border-r bg-card h-screen flex flex-col">
      <div className="p-4 border-b">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <CheckSquare className="h-6 w-6 text-primary" />
          Unified Reminders
        </h1>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        <div className="space-y-1">
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            Views
          </h2>
          {views.map((view) => {
            const Icon = view.icon;
            return (
              <button
                key={view.id}
                onClick={() => handleViewChange(view.id)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors',
                  currentView === view.id
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-accent'
                )}
              >
                <Icon className="h-4 w-4" />
                {view.label}
              </button>
            );
          })}
        </div>

        <div className="space-y-1">
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            Projects
          </h2>
          {projects && projects.length > 0 ? (
            projects.map((project) => (
              <button
                key={project.id}
                onClick={() => handleProjectClick(project.id)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors',
                  currentView === 'project' && selectedProjectId === project.id
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-accent'
                )}
              >
                <div
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: project.color || '#6b7280' }}
                />
                <span className="flex-1 text-left truncate">{project.name}</span>
                {project._count && (
                  <span className="text-xs text-muted-foreground">
                    {project._count.reminders}
                  </span>
                )}
              </button>
            ))
          ) : (
            <p className="text-sm text-muted-foreground px-3">No projects yet</p>
          )}
        </div>
      </div>

      <div className="p-4 border-t">
        <Button
          variant="ghost"
          className="w-full justify-start"
          onClick={() => setCurrentView('all')}
        >
          <SettingsIcon className="h-4 w-4 mr-2" />
          Settings
        </Button>
      </div>
    </div>
  );
}
