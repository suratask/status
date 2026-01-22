import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, RefreshCw, Search, Moon, Sun, Settings as SettingsIcon } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { syncApi } from '@/lib/api';
import { useStore } from '@/store/useStore';
import { ReminderDialog } from './ReminderDialog';

interface HeaderProps {
  onSearch: (query: string) => void;
  onOpenSettings: () => void;
}

export function Header({ onSearch, onOpenSettings }: HeaderProps) {
  const queryClient = useQueryClient();
  const { theme, setTheme } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [showReminderDialog, setShowReminderDialog] = useState(false);

  const syncMutation = useMutation({
    mutationFn: () => syncApi.syncAll(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reminders'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['labels'] });
    },
  });

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    onSearch(query);
  };

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
  };

  return (
    <>
      <header className="border-b bg-card sticky top-0 z-10">
        <div className="flex items-center gap-4 p-4">
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search reminders..."
                className="pl-9"
                value={searchQuery}
                onChange={handleSearchChange}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => syncMutation.mutate()}
              disabled={syncMutation.isPending}
            >
              <RefreshCw className={`h-4 w-4 ${syncMutation.isPending ? 'animate-spin' : ''}`} />
            </Button>

            <Button variant="outline" size="icon" onClick={toggleTheme}>
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>

            <Button variant="outline" size="icon" onClick={onOpenSettings}>
              <SettingsIcon className="h-4 w-4" />
            </Button>

            <Button onClick={() => setShowReminderDialog(true)}>
              <Plus className="h-4 w-4 mr-2" />
              New Reminder
            </Button>
          </div>
        </div>
      </header>

      <ReminderDialog
        open={showReminderDialog}
        onOpenChange={setShowReminderDialog}
      />
    </>
  );
}
