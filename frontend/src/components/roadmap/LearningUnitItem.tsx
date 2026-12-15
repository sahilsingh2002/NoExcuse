import { useState } from 'react';
import { 
  ChevronDown, 
  CheckCircle2, 
  Circle, 
  Clock, 
  Plus
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { LearningUnitResponseDTO } from '@/lib/roadmap';
import { TaskResponseDTO, TaskStatus, deleteTask, isActiveCurriculumTask } from '@/lib/tasks';
import { TaskCard } from '../dashboard/TaskCard';
import { AddTaskDialog } from '../dashboard/AddTaskDialog';
import { EditTaskDialog } from '../dashboard/EditTaskDialog';
import { Button } from '../ui/button';

interface LearningUnitItemProps {
  unit: LearningUnitResponseDTO;
  index: number;
  nextTaskId?: number | null;
  onTaskStatusChange: (taskId: number, newStatus: TaskStatus, recallPassed?: boolean) => void;
  onTaskAdded?: (unitId: number, newTask: TaskResponseDTO) => void;
  onTaskUpdated?: (unitId: number, updatedTask: TaskResponseDTO) => void;
  onTaskDeleted?: (unitId: number, taskId: number) => void;
}

export function LearningUnitItem({
  unit,
  index,
  nextTaskId,
  onTaskStatusChange,
  onTaskAdded,
  onTaskUpdated,
  onTaskDeleted,
}: LearningUnitItemProps) {
  const [isOpen, setIsOpen] = useState(index === 0);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskResponseDTO | null>(null);

  const tasks = unit.tasks || [];
  const activeTasks = tasks.filter((t) => isActiveCurriculumTask(t.status));
  const skippedCount = tasks.filter((t) => t.status === 'SKIPPED').length;
  const completedCount = activeTasks.filter((t) => t.status === 'COMPLETED').length;
  const isAllCompleted = activeTasks.length > 0 && completedCount === activeTasks.length;
  const percent = activeTasks.length === 0 ? 0 : Math.round((completedCount / activeTasks.length) * 100);

  const totalUnitMinutes = activeTasks.reduce((acc, t) => acc + (t.estimatedDurationMinutes || 0), 0);
  const unitHoursText = totalUnitMinutes > 0 ? `~${Math.round(totalUnitMinutes / 60)} hrs` : 'Self-paced';

  const handleDeleteTask = async (taskId: number) => {
    try {
      await deleteTask(taskId);
      toast.success("Task deleted successfully");
      if (onTaskDeleted) onTaskDeleted(unit.id, taskId);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to delete task");
    }
  };

  return (
    <div className="rounded-2xl border border-[#282E3B] bg-[#151821] overflow-hidden transition-all duration-200 hover:border-[#8B7CFF]/30">
      {/* Unit Header / Accordion Trigger */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between p-4 sm:p-5 cursor-pointer select-none bg-[#151821] hover:bg-[#1B1F2A]/70 transition-colors"
      >
        <div className="flex items-start gap-3 sm:gap-4 min-w-0">
          {/* Status Icon */}
          <div className="mt-0.5 shrink-0">
            {isAllCompleted ? (
              <CheckCircle2 className="h-5 w-5 text-[#34D399]" />
            ) : (
              <Circle className="h-5 w-5 text-[#70798B]/50" />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#8B7CFF] bg-[#24203C] px-2.5 py-0.5 rounded-full border border-[#8B7CFF]/25">
                Topic {index + 1}
              </span>
              <span className="text-xs text-[#969DAD] flex items-center gap-1 font-medium">
                <Clock className="h-3 w-3" />
                {unitHoursText}
              </span>
              <span className="text-xs text-[#969DAD] font-semibold">
                • {completedCount}/{activeTasks.length} Done ({percent}%)
                {skippedCount > 0 && ` • ${skippedCount} Skipped`}
              </span>
            </div>

            <h3 className="text-base sm:text-lg font-semibold text-[#F4F5F8] line-clamp-1">
              {unit.title}
            </h3>

            {unit.description && (
              <p className="text-xs text-[#969DAD] line-clamp-2 mt-0.5 max-w-2xl">
                {unit.description}
              </p>
            )}
          </div>
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-3 shrink-0 ml-2">
          {/* Progress Mini Bar */}
          <div className="hidden sm:flex flex-col items-end gap-1">
            <div className="w-24 h-1.5 bg-[#090B10] rounded-full overflow-hidden border border-[#202530]">
              <div
                className="h-full bg-[#34D399] rounded-full transition-all duration-300"
                style={{ width: `${percent}%` }}
              />
            </div>
            <span className="text-[10px] text-[#969DAD] font-medium">{percent}%</span>
          </div>

          <ChevronDown
            className={cn(
              "h-5 w-5 text-[#969DAD] transition-transform duration-200",
              isOpen && "rotate-180"
            )}
          />
        </div>
      </div>

      {/* Accordion Body: Tasks List */}
      {isOpen && (
        <div className="p-4 sm:p-5 pt-0 border-t border-[#202530] bg-[#0D0F15]/40 space-y-3">
          <div className="flex items-center justify-between pt-3 pb-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#969DAD]">
              Tasks ({tasks.length})
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                setIsAddModalOpen(true);
              }}
              className="h-7 text-xs font-medium text-[#8B7CFF] hover:text-[#9B8EFF] gap-1 px-2.5 rounded-lg hover:bg-[#24203C]/40"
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
                  isNext={task.id === nextTaskId}
                  onStatusChange={onTaskStatusChange}
                  onEdit={(t) => setEditingTask(t)}
                  onDelete={handleDeleteTask}
                />
              ))}
            </div>
          ) : (
            <div className="p-6 text-center border border-dashed rounded-xl border-[#282E3B] bg-[#151821]/30">
              <p className="text-xs text-[#969DAD] mb-3">
                No tasks added to this topic yet.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsAddModalOpen(true)}
                className="h-8 text-xs gap-1.5 border-[#282E3B] text-[#F4F5F8] hover:bg-[#1B1F2A]"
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
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        unitId={unit.id}
        unitTitle={unit.title}
        onTaskAdded={(newTask) => {
          if (onTaskAdded) onTaskAdded(unit.id, newTask);
          setIsAddModalOpen(false);
        }}
      />

      {/* Edit Task Modal */}
      <EditTaskDialog
        task={editingTask}
        isOpen={!!editingTask}
        onClose={() => setEditingTask(null)}
        onTaskUpdated={(updated) => {
          if (onTaskUpdated) onTaskUpdated(unit.id, updated);
          toast.success("Task updated successfully");
          setEditingTask(null);
        }}
      />
    </div>
  );
}
