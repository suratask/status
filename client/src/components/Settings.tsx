import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as Dialog from '@radix-ui/react-dialog';
import * as Label from '@radix-ui/react-label';
import * as Switch from '@radix-ui/react-switch';
import { X, Save } from 'lucide-react';
import { settingsApi } from '@/lib/api';
import { Button } from './ui/button';
import { Input } from './ui/input';

interface SettingsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function Settings({ open, onOpenChange }: SettingsProps) {
  const queryClient = useQueryClient();

  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: async () => {
      const response = await settingsApi.get();
      return response.data;
    },
  });

  const [formData, setFormData] = useState({
    todoistToken: '',
    appleCalDavUrl: '',
    appleUsername: '',
    applePassword: '',
    syncInterval: settings?.syncInterval || 300,
    defaultView: settings?.defaultView || 'all',
    theme: settings?.theme || 'system',
    notificationsEnabled: settings?.notificationsEnabled || false,
  });

  const updateMutation = useMutation({
    mutationFn: (data: any) => settingsApi.update(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      onOpenChange(false);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate(formData);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed left-[50%] top-[50%] z-50 w-full max-w-2xl max-h-[85vh] overflow-y-auto translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 sm:rounded-lg">
          <div className="flex items-center justify-between mb-6">
            <Dialog.Title className="text-lg font-semibold">Settings</Dialog.Title>
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon" className="h-6 w-6">
                <X className="h-4 w-4" />
              </Button>
            </Dialog.Close>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-sm font-semibold">Todoist Integration</h3>
              <div className="space-y-2">
                <Label.Root htmlFor="todoistToken">Todoist API Token</Label.Root>
                <Input
                  id="todoistToken"
                  type="password"
                  value={formData.todoistToken}
                  onChange={(e) => setFormData({ ...formData, todoistToken: e.target.value })}
                  placeholder="Enter your Todoist API token"
                />
                <p className="text-xs text-muted-foreground">
                  Get your token from{' '}
                  <a
                    href="https://todoist.com/app/settings/integrations/developer"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    Todoist Settings
                  </a>
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-semibold">Apple Reminders Integration (CalDAV)</h3>
              <div className="space-y-2">
                <Label.Root htmlFor="appleCalDavUrl">CalDAV Server URL</Label.Root>
                <Input
                  id="appleCalDavUrl"
                  type="url"
                  value={formData.appleCalDavUrl}
                  onChange={(e) => setFormData({ ...formData, appleCalDavUrl: e.target.value })}
                  placeholder="https://caldav.icloud.com"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label.Root htmlFor="appleUsername">Username (Email)</Label.Root>
                  <Input
                    id="appleUsername"
                    type="email"
                    value={formData.appleUsername}
                    onChange={(e) => setFormData({ ...formData, appleUsername: e.target.value })}
                    placeholder="your@icloud.com"
                  />
                </div>

                <div className="space-y-2">
                  <Label.Root htmlFor="applePassword">App-Specific Password</Label.Root>
                  <Input
                    id="applePassword"
                    type="password"
                    value={formData.applePassword}
                    onChange={(e) => setFormData({ ...formData, applePassword: e.target.value })}
                    placeholder="••••-••••-••••-••••"
                  />
                </div>
              </div>

              <p className="text-xs text-muted-foreground">
                Generate an app-specific password from{' '}
                <a
                  href="https://appleid.apple.com/account/manage"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  Apple ID Settings
                </a>
              </p>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-semibold">General Settings</h3>

              <div className="space-y-2">
                <Label.Root htmlFor="syncInterval">Sync Interval (seconds)</Label.Root>
                <Input
                  id="syncInterval"
                  type="number"
                  min="60"
                  value={formData.syncInterval}
                  onChange={(e) =>
                    setFormData({ ...formData, syncInterval: parseInt(e.target.value) })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label.Root htmlFor="defaultView">Default View</Label.Root>
                <select
                  id="defaultView"
                  value={formData.defaultView}
                  onChange={(e) => setFormData({ ...formData, defaultView: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <option value="all">All Tasks</option>
                  <option value="today">Today</option>
                  <option value="upcoming">Upcoming</option>
                </select>
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label.Root htmlFor="notifications">Enable Notifications</Label.Root>
                  <p className="text-xs text-muted-foreground">
                    Get notified about upcoming reminders
                  </p>
                </div>
                <Switch.Root
                  id="notifications"
                  checked={formData.notificationsEnabled}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, notificationsEnabled: checked })
                  }
                  className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 data-[state=checked]:bg-primary data-[state=unchecked]:bg-input"
                >
                  <Switch.Thumb className="pointer-events-none block h-5 w-5 rounded-full bg-background shadow-lg ring-0 transition-transform data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0" />
                </Switch.Root>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t">
              <Dialog.Close asChild>
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </Dialog.Close>
              <Button type="submit" disabled={updateMutation.isPending}>
                <Save className="h-4 w-4 mr-2" />
                Save Settings
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
