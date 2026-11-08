import React, { useState, useEffect } from 'react';
import { X, Loader2, Link2, Clock, Pencil } from 'lucide-react';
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
import { updateTask, TaskResponseDTO, TaskType, UpdateTaskRequestDTO } from '@/lib/tasks';

interface EditTaskDialogProps {
  task: TaskResponseDTO | null;
  isOpen: boolean;
  onClose: () => void;
  onTaskUpdated: (updatedTask: TaskResponseDTO) => void;
}

export function EditTaskDialog({
  task,
  isOpen,
  onClose,
  onTaskUpdated,
}: EditTaskDialogProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [estimatedDurationMinutes, setEstimatedDurationMinutes] = useState(30);
  const [type, setType] = useState<TaskType>('SOLVE_PROBLEM');
  const [externalUrl, setExternalUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (task) {
      setTitle(task.title || '');
      setDescription(task.description || '');
      setEstimatedDurationMinutes(task.estimatedDurationMinutes || 30);
      setType(task.type || 'SOLVE_PROBLEM');
      setExternalUrl(task.externalUrl || '');
      setError(null);
    }
  }, [task, isOpen]);

  if (!isOpen || !task) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    setLoading(true);
    setError(null);

    const payload: UpdateTaskRequestDTO = {
      title: title.trim(),
      description: description.trim(),
      estimatedDurationMinutes: Number(estimatedDurationMinutes) || 30,
      type,
      externalUrl: externalUrl.trim(),
    };

    try {
      const updated = await updateTask(task.id, payload);
      onTaskUpdated(updated);
      onClose();
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to update task');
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
                <Pencil className="h-4 w-4" />
              </span>
              <h3 className="text-lg font-heading font-semibold text-foreground">
                Edit Task Details
              </h3>
            </div>
            <p className="text-xs text-muted-foreground">
              Modify the title, estimated time, or study resource.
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
            <Label htmlFor="edit-task-title" className="text-xs font-medium">
              Task Title <span className="text-destructive">*</span>
            </Label>
            <Input
              id="edit-task-title"
              placeholder="e.g. Implement Binary Search algorithm"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-secondary/40 border-border"
              required
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="edit-task-desc" className="text-xs font-medium">
              Description / Notes (Optional)
            </Label>
            <textarea
              id="edit-task-desc"
              rows={3}
              placeholder="Key concepts, implementation tips, or complexity notes..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-md border border-border bg-secondary/40 p-3 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
            />
          </div>

          {/* Type & Duration Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Task Type</Label>
              <Select value={type} onValueChange={(val) => setType(val as TaskType)}>
                <SelectTrigger className="bg-secondary/40 border-border text-xs">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SOLVE_PROBLEM">Problem Solving</SelectItem>
                  <SelectItem value="READ">Reading / Doc</SelectItem>
                  <SelectItem value="WATCH">Video Lecture</SelectItem>
                  <SelectItem value="PRACTICE_SET">Practice Drill</SelectItem>
                  <SelectItem value="REVIEW">Flashcard / Review</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-task-duration" className="text-xs font-medium flex items-center gap-1">
                <Clock className="h-3 w-3 text-muted-foreground" />
                Est. Duration (Mins)
              </Label>
              <Input
                id="edit-task-duration"
                type="number"
                min={5}
                max={480}
                step={5}
                value={estimatedDurationMinutes}
                onChange={(e) => setEstimatedDurationMinutes(Number(e.target.value))}
                className="bg-secondary/40 border-border text-xs"
              />
            </div>
          </div>

          {/* External URL */}
          <div className="space-y-1.5">
            <Label htmlFor="edit-task-url" className="text-xs font-medium flex items-center gap-1">
              <Link2 className="h-3 w-3 text-muted-foreground" />
              Resource URL (Optional)
            </Label>
            <Input
              id="edit-task-url"
              type="url"
              placeholder="https://leetcode.com/problems/... or docs link"
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              className="bg-secondary/40 border-border text-xs"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-3">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onClose}
              disabled={loading}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={loading}
              className="text-xs font-semibold gap-1.5"
            >
              {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save Changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditTaskDialog;
