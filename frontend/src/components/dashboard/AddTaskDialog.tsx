import React, { useState } from 'react';
import { Plus, X, Loader2, Link2, Clock, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { createTask, TaskRequestDTO, TaskResponseDTO, TaskType } from '@/lib/tasks';

interface AddTaskDialogProps {
  unitId: number;
  unitTitle: string;
  isOpen: boolean;
  onClose: () => void;
  onTaskAdded: (newTask: TaskResponseDTO) => void;
}

export function AddTaskDialog({
  unitId,
  unitTitle,
  isOpen,
  onClose,
  onTaskAdded,
}: AddTaskDialogProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [estimatedDurationMinutes, setEstimatedDurationMinutes] = useState(30);
  const [type, setType] = useState<TaskType>('SOLVE_PROBLEM');
  const [externalUrl, setExternalUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    setLoading(true);
    setError(null);

    const payload: TaskRequestDTO = {
      title: title.trim(),
      description: description.trim() || undefined,
      estimatedDurationMinutes: Number(estimatedDurationMinutes) || 30,
      type,
      externalUrl: externalUrl.trim() || undefined,
      status: 'TODO',
    };

    try {
      const created = await createTask(unitId, payload);
      onTaskAdded(created);
      onClose();
      // Reset form
      setTitle('');
      setDescription('');
      setExternalUrl('');
      setEstimatedDurationMinutes(30);
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to create task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-fade-in">
      <div 
        className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="p-1.5 rounded-lg bg-primary/10 text-primary">
                <Sparkles className="h-4 w-4" />
              </span>
              <h3 className="text-lg font-heading font-semibold text-foreground">
                Add Task to Topic
              </h3>
            </div>
            <p className="text-xs text-muted-foreground line-clamp-1">
              Target: <span className="font-medium text-foreground">{unitTitle}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-xs text-destructive">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div className="space-y-1.5">
            <Label htmlFor="task-title" className="text-xs font-semibold">
              Task Title <span className="text-destructive">*</span>
            </Label>
            <Input
              id="task-title"
              placeholder="e.g. Solve LeetCode #20 - Valid Parentheses"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-10 text-sm"
              autoFocus
            />
          </div>

          {/* Type & Duration */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Activity Type</Label>
              <Select value={type} onValueChange={(val) => setType(val as TaskType)}>
                <SelectTrigger className="h-10 text-xs">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SOLVE_PROBLEM">Coding Problem</SelectItem>
                  <SelectItem value="READ">Reading / Docs</SelectItem>
                  <SelectItem value="WATCH">Video Lecture</SelectItem>
                  <SelectItem value="PRACTICE_SET">Drill / Quiz</SelectItem>
                  <SelectItem value="REVIEW">Review / Revision</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="task-duration" className="text-xs font-semibold flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                Minutes
              </Label>
              <Input
                id="task-duration"
                type="number"
                min={1}
                max={1440}
                value={estimatedDurationMinutes}
                onChange={(e) => setEstimatedDurationMinutes(Number(e.target.value))}
                className="h-10 text-sm"
              />
            </div>
          </div>

          {/* External URL */}
          <div className="space-y-1.5">
            <Label htmlFor="task-url" className="text-xs font-semibold flex items-center gap-1">
              <Link2 className="h-3.5 w-3.5 text-muted-foreground" />
              Resource / Problem Link (optional)
            </Label>
            <Input
              id="task-url"
              placeholder="https://leetcode.com/problems/..."
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              className="h-10 text-sm"
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="task-desc" className="text-xs font-semibold">
              Notes or Tips (optional)
            </Label>
            <Input
              id="task-desc"
              placeholder="Key edge cases or approaches to consider..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="h-10 text-sm"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
            <Button type="button" variant="ghost" onClick={onClose} disabled={loading} className="h-9 text-xs">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="h-9 px-4 text-xs font-medium gap-1.5">
              {loading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" />
                  Add Task
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
