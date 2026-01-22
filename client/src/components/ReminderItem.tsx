import React from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Clock, Flag, Trash2, Edit } from 'lucide-react';
import { Reminder, remindersApi } from '@/lib/api';
import { cn, formatDate, formatTime, isToday, isOverdue, getPriorityColor, getPriorityLabel } from '@/lib/utils';
import { Checkbox } from './ui/checkbox';
import { Button } from './ui/button';

interface ReminderItemProps {
  reminder: Reminder;
  onEdit: (reminder: Reminder) => void;
}

export function ReminderItem({ reminder, onEdit }: ReminderItemProps) {
  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    mutationFn: (completed: boolean) =>
      remindersApi.update(reminder.id, { completed }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reminders'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => remindersApi.delete(reminder.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reminders'] });
    },
  });

  const handleCheckboxChange = (checked: boolean) => {
    updateMutation.mutate(checked);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this reminder?')) {
      deleteMutation.mutate();
    }
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit(reminder);
  };

  const isTaskOverdue = reminder.dueDate && !reminder.completed && isOverdue(reminder.dueDate);
  const isTaskToday = reminder.dueDate && isToday(reminder.dueDate);

  return (
    <div
      className={cn(
        'group flex items-start gap-3 p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors',
        reminder.completed && 'opacity-60'
      )}
    >
      <Checkbox
        checked={reminder.completed}
        onCheckedChange={handleCheckboxChange}
        className="mt-1"
      />

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <h3
              className={cn(
                'font-medium',
                reminder.completed && 'line-through text-muted-foreground'
              )}
            >
              {reminder.title}
            </h3>
            {reminder.description && (
              <p className="text-sm text-muted-foreground mt-1">{reminder.description}</p>
            )}
          </div>

          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={handleEdit}
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-destructive hover:text-destructive"
              onClick={handleDelete}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-4 mt-2 text-sm">
          {reminder.dueDate && (
            <div
              className={cn(
                'flex items-center gap-1',
                isTaskOverdue && 'text-red-600 dark:text-red-400',
                isTaskToday && 'text-blue-600 dark:text-blue-400'
              )}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>{formatDate(reminder.dueDate)}</span>
              {reminder.dueTime && <span className="ml-1">{formatTime(reminder.dueTime)}</span>}
            </div>
          )}

          {reminder.priority > 1 && (
            <div className={cn('flex items-center gap-1', getPriorityColor(reminder.priority))}>
              <Flag className="h-3.5 w-3.5" />
              <span>{getPriorityLabel(reminder.priority)}</span>
            </div>
          )}

          {reminder.project && (
            <span
              className="px-2 py-0.5 rounded-full text-xs"
              style={{
                backgroundColor: reminder.project.color ? `${reminder.project.color}20` : undefined,
                color: reminder.project.color,
              }}
            >
              {reminder.project.name}
            </span>
          )}

          {reminder.labels && reminder.labels.length > 0 && (
            <div className="flex gap-1">
              {reminder.labels.map((label) => (
                <span
                  key={label.id}
                  className="px-2 py-0.5 rounded-full text-xs"
                  style={{
                    backgroundColor: label.color ? `${label.color}20` : undefined,
                    color: label.color,
                  }}
                >
                  {label.name}
                </span>
              ))}
            </div>
          )}

          <span className="text-xs text-muted-foreground ml-auto">
            {reminder.source === 'todoist' && '📝 Todoist'}
            {reminder.source === 'apple' && '🍎 Apple'}
            {reminder.source === 'local' && '💻 Local'}
          </span>
        </div>
      </div>
    </div>
  );
}
