import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { remindersApi, Reminder } from '@/lib/api';
import { ReminderItem } from './ReminderItem';
import { ReminderDialog } from './ReminderDialog';
import { useStore } from '@/store/useStore';

interface ReminderListProps {
  searchQuery?: string;
}

export function ReminderList({ searchQuery }: ReminderListProps) {
  const { currentView, selectedProjectId } = useStore();
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);
  const [showEditDialog, setShowEditDialog] = useState(false);

  const { data: reminders, isLoading } = useQuery({
    queryKey: ['reminders', currentView, selectedProjectId, searchQuery],
    queryFn: async () => {
      let response;

      if (currentView === 'today') {
        response = await remindersApi.getToday();
      } else if (currentView === 'upcoming') {
        response = await remindersApi.getUpcoming();
      } else if (currentView === 'project' && selectedProjectId) {
        response = await remindersApi.getAll({ projectId: selectedProjectId });
      } else {
        response = await remindersApi.getAll({
          search: searchQuery,
          sortBy: 'dueDate',
          sortOrder: 'asc',
        });
      }

      return response.data;
    },
  });

  const handleEdit = (reminder: Reminder) => {
    setEditingReminder(reminder);
    setShowEditDialog(true);
  };

  const handleCloseEdit = () => {
    setShowEditDialog(false);
    setTimeout(() => setEditingReminder(null), 200);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const completedReminders = reminders?.filter((r) => r.completed) || [];
  const incompleteReminders = reminders?.filter((r) => !r.completed) || [];

  return (
    <>
      <div className="space-y-6">
        {incompleteReminders.length === 0 && completedReminders.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              {searchQuery
                ? 'No reminders found matching your search.'
                : 'No reminders yet. Create one to get started!'}
            </p>
          </div>
        ) : (
          <>
            {incompleteReminders.length > 0 && (
              <div className="space-y-2">
                {incompleteReminders.map((reminder) => (
                  <ReminderItem key={reminder.id} reminder={reminder} onEdit={handleEdit} />
                ))}
              </div>
            )}

            {completedReminders.length > 0 && (
              <div className="space-y-2">
                <h2 className="text-sm font-semibold text-muted-foreground px-4">
                  Completed ({completedReminders.length})
                </h2>
                {completedReminders.map((reminder) => (
                  <ReminderItem key={reminder.id} reminder={reminder} onEdit={handleEdit} />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <ReminderDialog
        open={showEditDialog}
        onOpenChange={handleCloseEdit}
        reminder={editingReminder}
      />
    </>
  );
}
