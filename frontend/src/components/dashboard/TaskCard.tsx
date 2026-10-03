import { useState } from 'react';
import { Check, Clock, GripVertical } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface Task {
  id: string;
  title: string;
  estimatedHours: number;
  domain: string;
  isCompleted: boolean;
  priority?: 'low' | 'medium' | 'high';
}

interface TaskCardProps {
  task: Task;
  onComplete?: (id: string, completed: boolean) => void;
}

export function TaskCard({ task, onComplete }: TaskCardProps) {
  const [isCompleted, setIsCompleted] = useState(task.isCompleted);

  const handleComplete = () => {
    const newState = !isCompleted;
    setIsCompleted(newState);
    if (onComplete) onComplete(task.id, newState);
  };

  return (
    <div
      className={cn(
        "group relative flex items-center gap-4 rounded-xl border p-4 transition-all duration-300 ease-out",
        isCompleted
          ? "bg-success/5 border-success/20 opacity-80 scale-[0.99] shadow-inner"
          : "bg-card border-border hover:border-primary/30 hover:shadow-md hover:shadow-primary/5 hover:-translate-y-[1px]"
      )}
    >
      {/* Drag handle (visual only for now) */}
      <button className="text-muted-foreground/40 hover:text-foreground/80 transition-colors cursor-grab active:cursor-grabbing hidden sm:block">
        <GripVertical className="h-5 w-5" />
      </button>

      {/* Checkbox */}
      <button
        onClick={handleComplete}
        className={cn(
          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-all duration-300",
          isCompleted
            ? "bg-success border-success text-success-foreground"
            : "border-muted-foreground/40 hover:border-primary text-transparent"
        )}
      >
        <Check className={cn("h-4 w-4 transition-transform duration-300", isCompleted ? "scale-100" : "scale-0")} />
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <h4
          className={cn(
            "text-base font-medium transition-colors duration-300 line-clamp-1",
            isCompleted ? "text-muted-foreground line-through" : "text-foreground"
          )}
        >
          {task.title}
        </h4>
        <div className="mt-1.5 flex items-center gap-3 text-xs">
          <span className={cn(
            "flex items-center gap-1",
            isCompleted ? "text-muted-foreground/60" : "text-muted-foreground"
          )}>
            <Clock className="h-3.5 w-3.5" />
            {task.estimatedHours}h
          </span>
          <span className={cn(
            "rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
            isCompleted ? "border-success/20 text-success/70" : "border-primary/20 text-primary"
          )}>
            {task.domain}
          </span>
        </div>
      </div>
    </div>
  );
}
