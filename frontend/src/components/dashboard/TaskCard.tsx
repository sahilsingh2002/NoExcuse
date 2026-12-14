import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Check, 
  Clock, 
  ExternalLink, 
  Code2, 
  BookOpen, 
  PlayCircle,
  Play,
  Target, 
  RefreshCw,
  Sparkles,
  Pencil,
  Trash2,
  RotateCcw,
  Ban
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { TaskResponseDTO, TaskStatus, TaskType, startFocusSession } from '@/lib/tasks';

// Type visual badge configuration
const TYPE_CONFIG: Record<TaskType, { label: string; icon: React.ComponentType<{ className?: string }>; badgeClass: string }> = {
  SOLVE_PROBLEM: {
    label: 'Problem',
    icon: Code2,
    badgeClass: 'bg-[#8B7CFF]/15 text-[#8B7CFF] border-[#8B7CFF]/30',
  },
  READ: {
    label: 'Read',
    icon: BookOpen,
    badgeClass: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  },
  WATCH: {
    label: 'Watch',
    icon: PlayCircle,
    badgeClass: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
  },
  PRACTICE_SET: {
    label: 'Drill',
    icon: Target,
    badgeClass: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  },
  REVIEW: {
    label: 'Review',
    icon: RefreshCw,
    badgeClass: 'bg-[#34D399]/15 text-[#34D399] border-[#34D399]/30',
  },
};

export interface TaskCardProps {
  task: TaskResponseDTO;
  isNext?: boolean;
  onStatusChange?: (taskId: number, newStatus: TaskStatus, recallPassed?: boolean) => void;
  onComplete?: (id: string, completed: boolean) => void;
  onEdit?: (task: TaskResponseDTO) => void;
  onDelete?: (taskId: number) => void;
}

export function TaskCard({ task, isNext, onStatusChange, onComplete, onEdit, onDelete }: TaskCardProps) {
  const navigate = useNavigate();
  const isCompleted = task.status === 'COMPLETED';
  const isSkipped = task.status === 'SKIPPED';
  const isCancelled = task.status === 'CANCELLED';
  const isInactive = isSkipped || isCancelled;
  const [isUpdating, setIsUpdating] = useState(false);
  const [askRecall, setAskRecall] = useState(false);

  const typeConfig = TYPE_CONFIG[task.type] || TYPE_CONFIG.SOLVE_PROBLEM;
  const TypeIcon = typeConfig.icon;

  const applyStatusChange = async (e: React.MouseEvent, nextStatus: TaskStatus, recallPassed?: boolean) => {
    e.stopPropagation();
    if (isUpdating) return;

    setIsUpdating(true);
    try {
      if (onStatusChange) {
        await onStatusChange(task.id, nextStatus, recallPassed);
      } else if (onComplete && (nextStatus === 'COMPLETED' || nextStatus === 'TODO')) {
        onComplete(String(task.id), nextStatus === 'COMPLETED');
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
          ? "bg-[#151821]/50 border-[#202530] opacity-75"
          : isInactive
          ? "bg-[#151821]/35 border-[#202530] opacity-65"
          : isNext
          ? "bg-[#24203C]/25 border-[#8B7CFF] shadow-[0_0_15px_rgba(139,124,255,0.06)] ring-1 ring-[#8B7CFF]/40"
          : "bg-[#151821] border-[#282E3B] hover:border-[#8B7CFF]/40 hover:bg-[#202533]"
      )}
    >
      <div className="flex items-center gap-3.5 min-w-0 flex-1">
        {/* Checkbox / Skipped indicator */}
        {isInactive ? (
          <div
            aria-label={isSkipped ? "Task skipped" : "Task cancelled"}
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-dashed border-[#4A5568] text-[#70798B]"
            title={isSkipped ? "Skipped in schedule" : "Cancelled"}
          >
            <Ban className="h-3 w-3" />
          </div>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              if (task.type === 'REVIEW' && !isCompleted && onStatusChange) {
                e.stopPropagation();
                setAskRecall(true);
              } else {
                applyStatusChange(e, isCompleted ? 'TODO' : 'COMPLETED');
              }
            }}
            disabled={isUpdating}
            aria-label={isCompleted ? "Mark task as incomplete" : "Mark task as completed"}
            className={cn(
              "relative flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#8B7CFF]",
              isCompleted
                ? "bg-[#34D399] border-[#34D399] text-[#090B10] shadow-sm"
                : isNext
                ? "border-[#8B7CFF] hover:bg-[#8B7CFF]/20 text-transparent"
                : "border-[#282E3B] hover:border-[#8B7CFF] hover:bg-[#24203C]/30 text-transparent"
            )}
          >
            <Check className={cn("h-3.5 w-3.5 stroke-[3] transition-transform duration-200", isCompleted ? "scale-100" : "scale-0")} />
          </button>
        )}

        {/* Task Details */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            {isNext && !isCompleted && !isInactive && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#8B7CFF] text-[#090B10]">
                <Sparkles className="h-2.5 w-2.5" />
                Up Next
              </span>
            )}

            {isInactive && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#1B1F2A] text-[#969DAD] border border-[#282E3B]">
                {isSkipped ? 'Skipped' : 'Cancelled'}
              </span>
            )}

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
              <span className="text-[11px] text-[#969DAD] flex items-center gap-1 font-medium">
                <Clock className="h-3 w-3" />
                {task.estimatedDurationMinutes}m
              </span>
            )}
          </div>

          <h4
            className={cn(
              "font-medium text-sm sm:text-base leading-snug transition-all line-clamp-1",
              isCompleted || isInactive
                ? "text-[#70798B] line-through decoration-[#70798B]/50"
                : "text-[#F4F5F8]"
            )}
          >
            {task.title}
          </h4>

          {askRecall && (
            <div className="flex items-center gap-2 mt-1.5">
              <button
                type="button"
                onClick={(e) => { applyStatusChange(e, 'COMPLETED', true); setAskRecall(false); }}
                disabled={isUpdating}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold bg-[#34D399]/15 text-[#34D399] border border-[#34D399]/30 hover:bg-[#34D399] hover:text-[#090B10] transition-colors"
              >
                Solved clean
              </button>
              <button
                type="button"
                onClick={(e) => { applyStatusChange(e, 'COMPLETED', false); setAskRecall(false); }}
                disabled={isUpdating}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold bg-[#24203C]/70 text-[#8B7CFF] border border-[#8B7CFF]/30 hover:bg-[#8B7CFF] hover:text-[#090B10] transition-colors"
              >
                Needed help
              </button>
            </div>
          )}

          {task.description && (
            <p className={cn(
              "text-xs line-clamp-1 mt-0.5",
              isCompleted || isInactive ? "text-[#70798B]/70" : "text-[#969DAD]"
            )}>
              {task.description}
            </p>
          )}
        </div>
      </div>

      {/* Actions (Restore, Focus Timer, External Link, Edit, Delete) */}
      <div className="flex items-center gap-1 shrink-0">
        {isSkipped && onStatusChange && (
          <button
            type="button"
            onClick={(e) => applyStatusChange(e, 'TODO')}
            disabled={isUpdating}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold bg-[#24203C]/70 text-[#8B7CFF] border border-[#8B7CFF]/30 hover:bg-[#8B7CFF] hover:text-[#090B10] transition-colors"
            title="Restore task to curriculum"
          >
            <RotateCcw className="h-3 w-3" />
            Restore
          </button>
        )}

        {!isCompleted && !isInactive && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              startFocusSession(task.id, navigate);
            }}
            className={cn(
              "p-1.5 rounded-lg transition-all",
              isNext
                ? "text-[#8B7CFF] hover:bg-[#8B7CFF]/20"
                : "text-[#969DAD] hover:text-[#8B7CFF] hover:bg-[#1B1F2A]"
            )}
            title="Start focus timer for this task"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
          </button>
        )}

        {task.externalUrl && (
          <a
            href={task.externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="p-1.5 text-[#969DAD] hover:text-[#8B7CFF] transition-colors rounded-lg hover:bg-[#1B1F2A]"
            title="Open practice link / resource"
          >
            <ExternalLink className="h-4 w-4" />
          </a>
        )}

        {onEdit && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(task);
            }}
            className="p-1.5 text-[#969DAD] hover:text-[#8B7CFF] opacity-0 group-hover:opacity-100 transition-all rounded-lg hover:bg-[#1B1F2A]"
            title="Edit task"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
        )}

        {onDelete && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(task.id);
            }}
            className="p-1.5 text-[#969DAD] hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-all rounded-lg hover:bg-[#1B1F2A]"
            title="Delete task"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

export default TaskCard;
