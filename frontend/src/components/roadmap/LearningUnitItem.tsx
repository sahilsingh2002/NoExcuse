import { useState } from 'react';
import { 
  ChevronDown, 
  CheckCircle2, 
  Circle, 
  Clock, 
  Plus
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { LearningUnitResponseDTO } from '@/lib/roadmap';
import { TaskResponseDTO, TaskStatus } from '@/lib/tasks';
import { TaskCard } from '../dashboard/TaskCard';
import { AddTaskDialog } from '../dashboard/AddTaskDialog';
import { Button } from '../ui/button';

interface LearningUnitItemProps {
  unit: LearningUnitResponseDTO;
  index: number;
  onTaskStatusChange: (taskId: number, newStatus: TaskStatus) => void;
  onTaskAdded?: (unitId: number, newTask: TaskResponseDTO) => void;
}

export function LearningUnitItem({
  unit,
  index,
  onTaskStatusChange,
  onTaskAdded,
}: LearningUnitItemProps) {
  const [isOpen, setIsOpen] = useState(index === 0); // First unit expanded by default
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const tasks = unit.tasks || [];
  const completedCount = tasks.filter((t) => t.status === 'COMPLETED').length;
  const isAllCompleted = tasks.length > 0 && completedCount === tasks.length;
  const percent = tasks.length === 0 ? 0 : Math.round((completedCount / tasks.length) * 100);

  return (
    <div className="rounded-2xl border border-border bg-card/50 overflow-hidden transition-all duration-200 hover:border-primary/20">
      {/* Unit Header / Accordion Trigger */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between p-4 sm:p-5 cursor-pointer select-none bg-card hover:bg-muted/30 transition-colors"
      >
        <div className="flex items-start gap-3 sm:gap-4 min-w-0">
          {/* Status Icon */}
          <div className="mt-0.5 shrink-0">
            {isAllCompleted ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
            ) : (
              <Circle className="h-5 w-5 text-muted-foreground/40" />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                Topic {index + 1}
              </span>
              <span className="text-xs text-muted-foreground flex items-center gap-1 font-medium">
                <Clock className="h-3 w-3" />
                {unit.description ? '~3-4 hrs' : 'Self-paced'}
              </span>
              <span className="text-xs text-muted-foreground font-semibold">
                • {completedCount}/{tasks.length} Completed ({percent}%)
              </span>
            </div>

            <h3 className="text-base sm:text-lg font-heading font-bold text-foreground line-clamp-1">
              {unit.title}
            </h3>

            {unit.description && (
              <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5 max-w-2xl">
                {unit.description}
              </p>
            )}
          </div>
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-3 shrink-0 ml-2">
          {/* Progress Mini Bar */}
          <div className="hidden sm:flex flex-col items-end gap-1">
            <div className="w-24 h-1.5 bg-secondary rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                style={{ width: `${percent}%` }}
              />
            </div>
            <span className="text-[10px] text-muted-foreground font-medium">{percent}%</span>
          </div>

          <ChevronDown
            className={cn(
              "h-5 w-5 text-muted-foreground transition-transform duration-200",
              isOpen && "rotate-180"
            )}
          />
        </div>
      </div>

      {/* Accordion Body: Tasks List */}
      {isOpen && (
        <div className="p-4 sm:p-5 pt-0 border-t border-border/40 bg-background/40 space-y-3 animate-fade-in">
          <div className="flex items-center justify-between pt-3 pb-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Tasks ({tasks.length})
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsAddModalOpen(true)}
              className="h-7 text-xs font-medium text-primary hover:text-primary gap-1 px-2.5 rounded-lg hover:bg-primary/10"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Task
            </Button>
          </div>

          {tasks.length > 0 ? (
            <div className="flex flex-col gap-2.5">
              {tasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onStatusChange={onTaskStatusChange}
                />
              ))}
            </div>
          ) : (
            <div className="p-6 text-center border border-dashed rounded-xl border-border/80">
              <p className="text-xs text-muted-foreground mb-3">
                No tasks added to this topic yet.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsAddModalOpen(true)}
                className="h-8 text-xs gap-1.5"
              >
                <Plus className="h-3.5 w-3.5" />
                Add First Task
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Add Task Modal */}
      <AddTaskDialog
        unitId={unit.id}
        unitTitle={unit.title}
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onTaskAdded={(newTask) => onTaskAdded && onTaskAdded(unit.id, newTask)}
      />
    </div>
  );
}
