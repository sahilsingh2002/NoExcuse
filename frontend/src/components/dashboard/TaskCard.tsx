import React, { useState } from 'react';
import { 
  Check, 
  Clock, 
  ExternalLink, 
  Code2, 
  BookOpen, 
  PlayCircle, 
  Target, 
  RefreshCw 
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { TaskResponseDTO, TaskStatus, TaskType } from '@/lib/tasks';

// Type visual badge configuration
const TYPE_CONFIG: Record<TaskType, { label: string; icon: React.ComponentType<{ className?: string }>; badgeClass: string }> = {
  SOLVE_PROBLEM: {
    label: 'Problem',
    icon: Code2,
    badgeClass: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
  },
  READ: {
    label: 'Read',
    icon: BookOpen,
    badgeClass: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  },
  WATCH: {
    label: 'Watch',
    icon: PlayCircle,
    badgeClass: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
  },
  PRACTICE_SET: {
    label: 'Drill',
    icon: Target,
    badgeClass: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  },
  REVIEW: {
    label: 'Review',
    icon: RefreshCw,
    badgeClass: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  },
};

export interface TaskCardProps {
  task: TaskResponseDTO;
  onStatusChange?: (taskId: number, newStatus: TaskStatus) => void;
  onComplete?: (id: string, completed: boolean) => void;
}

export function TaskCard({ task, onStatusChange, onComplete }: TaskCardProps) {
  const isCompleted = task.status === 'COMPLETED';
  const [isUpdating, setIsUpdating] = useState(false);

  const typeConfig = TYPE_CONFIG[task.type] || TYPE_CONFIG.SOLVE_PROBLEM;
  const TypeIcon = typeConfig.icon;

  const toggleStatus = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isUpdating) return;

    const nextStatus: TaskStatus = isCompleted ? 'TODO' : 'COMPLETED';
    setIsUpdating(true);

    try {
      if (onStatusChange) {
        await onStatusChange(task.id, nextStatus);
      } else if (onComplete) {
        onComplete(String(task.id), !isCompleted);
      }
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div
      className={cn(
        "group relative flex items-center justify-between gap-3 sm:gap-4 rounded-xl border p-3.5 sm:p-4 transition-all duration-200",
        isCompleted
          ? "bg-muted/40 border-border/60 opacity-75"
          : "bg-card border-border hover:border-primary/40 hover:shadow-sm hover:shadow-primary/5"
      )}
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {/* Modern Circular Checkbox */}
        <button
          type="button"
          onClick={toggleStatus}
          disabled={isUpdating}
          aria-label={isCompleted ? "Mark task as incomplete" : "Mark task as completed"}
          className={cn(
            "relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            isCompleted
              ? "bg-emerald-600 border-emerald-600 text-white shadow-sm"
              : "border-muted-foreground/40 hover:border-primary hover:scale-105 active:scale-95 text-transparent"
          )}
        >
          <Check className={cn("h-3.5 w-3.5 stroke-[3] transition-transform duration-200", isCompleted ? "scale-100" : "scale-0")} />
        </button>

        {/* Task Details */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={cn(
                "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border",
                typeConfig.badgeClass
              )}
            >
              <TypeIcon className="h-2.5 w-2.5" />
              {typeConfig.label}
            </span>

            {task.estimatedDurationMinutes > 0 && (
              <span className="text-[11px] text-muted-foreground flex items-center gap-1 font-medium">
                <Clock className="h-3 w-3" />
                {task.estimatedDurationMinutes}m
              </span>
            )}
          </div>

          <h4
            className={cn(
              "font-heading font-medium text-sm sm:text-base leading-snug mt-1 transition-all line-clamp-1",
              isCompleted && "line-through text-muted-foreground"
            )}
          >
            {task.title}
          </h4>

          {task.description && (
            <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
              {task.description}
            </p>
          )}
        </div>
      </div>

      {/* External Link */}
      {task.externalUrl && (
        <a
          href={task.externalUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="shrink-0 p-2 text-muted-foreground/60 hover:text-primary transition-colors rounded-lg hover:bg-secondary"
          title="Open practice link / resource"
        >
          <ExternalLink className="h-4 w-4" />
        </a>
      )}
    </div>
  );
}

export default TaskCard;
