import { useState, useEffect, useRef } from 'react';
import { 
  X, 
  RotateCcw, 
  Sparkles, 
  Calendar, 
  Scissors, 
  CheckCircle2, 
  AlertTriangle, 
  AlertOctagon, 
  Loader2, 
  ArrowRight,
  TrendingUp,
  Check,
  Undo2,
  Gauge
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
  GoalPaceResponseDTO, 
  GoalPaceStatus, 
  simulateGoalPace, 
  rebalanceGoal 
} from '@/lib/goals';
import { TaskResponseDTO } from '@/lib/tasks';
import { toast } from 'sonner';

interface RebalanceModalProps {
  goalId: number;
  initialPace: GoalPaceResponseDTO;
  currentTargetDate?: string;
  isOpen: boolean;
  onClose: () => void;
  onRebalanced: (newPace: GoalPaceResponseDTO) => void;
}

const formatLocalIsoDate = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const getLocalDateOffset = (offsetDays: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return formatLocalIsoDate(d);
};

const toggleIdInSet = (prev: Set<number>, taskId: number): Set<number> => {
  const next = new Set(prev);
  if (next.has(taskId)) next.delete(taskId);
  else next.add(taskId);
  return next;
};

const sumTaskHours = (tasks: TaskResponseDTO[], selectedIds: Set<number>): string => {
  const mins = tasks
    .filter((t) => selectedIds.has(t.id))
    .reduce((acc, t) => acc + (t.estimatedDurationMinutes || 0), 0);
  return (mins / 60).toFixed(1);
};

export function RebalanceModal({
  goalId,
  initialPace,
  currentTargetDate,
  isOpen,
  onClose,
  onRebalanced,
}: RebalanceModalProps) {
  const todayStr = getLocalDateOffset(0);
  const tomorrowStr = getLocalDateOffset(1);

  const resolveInitialTargetDate = () => {
    const candidate = initialPace.options?.suggestedExtendedDate || currentTargetDate || '';
    return candidate > todayStr ? candidate : '';
  };

  // Input levers state
  const [hoursPerDay, setHoursPerDay] = useState<number>(
    Math.max(1, Math.round(initialPace.currentHoursPerDay || 2))
  );
  const [targetDate, setTargetDate] = useState<string>(resolveInitialTargetDate);
  const [selectedTaskIds, setSelectedTaskIds] = useState<Set<number>>(new Set());
  const [restoreTaskIds, setRestoreTaskIds] = useState<Set<number>>(new Set());

  // Simulation preview state
  const [simulatedPace, setSimulatedPace] = useState<GoalPaceResponseDTO>(initialPace);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Debounce ref
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Initialize defaults when modal opens
  useEffect(() => {
    if (isOpen) {
      setHoursPerDay(Math.max(1, Math.round(initialPace.currentHoursPerDay || 2)));
      const candidate = initialPace.options?.suggestedExtendedDate || currentTargetDate || '';
      setTargetDate(candidate > todayStr ? candidate : '');

      // Auto-preselect recommended prunable tasks if behind
      if (initialPace.options?.prunableTasks && initialPace.status !== 'ON_TRACK') {
        setSelectedTaskIds(new Set(initialPace.options.prunableTasks.map((t) => t.id)));
      } else {
        setSelectedTaskIds(new Set());
      }
      setRestoreTaskIds(new Set());
      setSimulatedPace(initialPace);
    }
  }, [isOpen, initialPace, currentTargetDate, todayStr]);

  // Debounced simulation effect
  useEffect(() => {
    if (!isOpen) return;

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    setIsSimulating(true);
    debounceTimerRef.current = setTimeout(async () => {
      try {
        const preview = await simulateGoalPace(goalId, {
          suggestedHoursPerDay: Math.round(hoursPerDay),
          simulatedTargetDate: targetDate || undefined,
          taskIds: Array.from(selectedTaskIds),
          taskIdsToRestore: Array.from(restoreTaskIds),
        });
        setSimulatedPace(preview);
      } catch (err) {
        console.error("Simulation failed:", err);
      } finally {
        setIsSimulating(false);
      }
    }, 250);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [hoursPerDay, targetDate, selectedTaskIds, restoreTaskIds, goalId, isOpen]);

  if (!isOpen) return null;

  const prunableTasks = initialPace.options?.prunableTasks || [];
  const skippedTasks = initialPace.skippedTasks || [];

  const handleToggleAll = (tasks: TaskResponseDTO[], current: Set<number>, setter: (s: Set<number>) => void) => {
    if (current.size === tasks.length) {
      setter(new Set());
    } else {
      setter(new Set(tasks.map((t) => t.id)));
    }
  };

  // Commit rebalance
  const handleApplyRebalance = async () => {
    if (targetDate && targetDate <= todayStr) {
      toast.error("Target date must be in the future.");
      return;
    }

    setIsSubmitting(true);
    try {
      const updated = await rebalanceGoal(goalId, {
        newHoursPerDay: Math.round(hoursPerDay),
        newTargetDate: targetDate && targetDate !== currentTargetDate ? targetDate : undefined,
        taskIdsToSkip: Array.from(selectedTaskIds),
        taskIdsToRestore: Array.from(restoreTaskIds),
      });

      toast.success("Goal pace rebalanced successfully! Schedule updated.");
      onRebalanced(updated);
      onClose();
    } catch (err: any) {
      console.error("Failed to apply rebalance:", err);
      toast.error(err?.response?.data?.message || "Failed to apply rebalance");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Helper status renderers
  const getStatusBadge = (status: GoalPaceStatus) => {
    switch (status) {
      case 'ON_TRACK':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#162B23] text-[#34D399] border border-[#34D399]/30">
            <CheckCircle2 className="h-3.5 w-3.5" />
            On Track
          </span>
        );
      case 'BEHIND':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#2B2316] text-[#FBBF24] border border-[#FBBF24]/30">
            <AlertTriangle className="h-3.5 w-3.5" />
            Behind Schedule
          </span>
        );
      case 'DEADLINE_AT_RISK':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#2E1818] text-[#F87171] border border-[#F87171]/40">
            <AlertOctagon className="h-3.5 w-3.5" />
            Deadline at Risk
          </span>
        );
    }
  };

  const selectedTrimHours = sumTaskHours(prunableTasks, selectedTaskIds);
  const selectedRestoreHours = sumTaskHours(skippedTasks, restoreTaskIds);
  const maxHoursSlider = Math.max(8, Math.ceil(initialPace.currentHoursPerDay || 8));
  const activePaceMultiplier = simulatedPace.paceMultiplier ?? initialPace.paceMultiplier;

  const renderTaskChecklist = (
    tasks: TaskResponseDTO[],
    selectedSet: Set<number>,
    onToggle: (taskId: number) => void,
    accent: 'pink' | 'emerald'
  ) => (
    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
      {tasks.map((task) => {
        const isSelected = selectedSet.has(task.id);
        const activeClasses =
          accent === 'pink'
            ? 'bg-[#2B1B2A]/40 border-[#F472B6]/40 text-[#F4F5F8]'
            : 'bg-[#162B23]/40 border-[#34D399]/40 text-[#F4F5F8]';
        const checkboxClasses =
          accent === 'pink'
            ? 'bg-[#F472B6] border-[#F472B6] text-[#090B10]'
            : 'bg-[#34D399] border-[#34D399] text-[#090B10]';

        return (
          <div
            key={task.id}
            onClick={() => onToggle(task.id)}
            className={`flex items-center justify-between p-2.5 rounded-lg border text-xs cursor-pointer transition-all ${
              isSelected
                ? activeClasses
                : 'bg-[#171B26] border-[#242936] text-[#969DAD] hover:border-[#282E3B]'
            }`}
          >
            <div className="flex items-center gap-2.5 flex-1 min-w-0 pr-2">
              <div
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                  isSelected ? checkboxClasses : 'border-[#4A5568]'
                }`}
              >
                {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
              </div>
              <span className="truncate font-medium">{task.title}</span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[10px] font-mono text-[#70798B]">
                {task.estimatedDurationMinutes}m
              </span>
              <span className="text-[9px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded bg-[#1F2430] text-[#8B7CFF]">
                {task.type}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl rounded-2xl border border-[#282E3B] bg-[#151821] shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#282E3B] px-6 py-4 bg-[#11131A]">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#24203C] text-[#8B7CFF] border border-[#8B7CFF]/30">
              <RotateCcw className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#F4F5F8]">Adaptive Pace Rebalancing</h2>
              <p className="text-xs text-[#969DAD]">Adjust daily hours, extend deadline, or trim non-core drills</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-[#969DAD] hover:bg-[#202530] hover:text-[#F4F5F8] transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 max-h-[calc(85vh-130px)] overflow-y-auto">
          {/* Live Simulation Outcome Banner */}
          <div className="rounded-xl border border-[#282E3B] bg-[#0D0F15] p-4 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#969DAD]">Simulation Status:</span>
                {getStatusBadge(simulatedPace.status)}
                {isSimulating && <Loader2 className="h-3.5 w-3.5 text-[#8B7CFF] animate-spin ml-1" />}
              </div>

              {simulatedPace.status === 'ON_TRACK' && initialPace.status !== 'ON_TRACK' && (
                <span className="text-xs font-medium text-[#34D399] flex items-center gap-1 bg-[#162B23] px-2.5 py-0.5 rounded-full border border-[#34D399]/30">
                  <Sparkles className="h-3 w-3" />
                  Pace resolved! Ready to lock in
                </span>
              )}
              {initialPace.pastSkippedDays > 0 && (
                <span className="text-[11px] font-medium text-[#FBBF24] bg-[#2B2316] px-2.5 py-0.5 rounded-full border border-[#FBBF24]/30">
                  {initialPace.pastSkippedDays} inactive day{initialPace.pastSkippedDays === 1 ? '' : 's'} since start
                </span>
              )}
              {activePaceMultiplier !== undefined && activePaceMultiplier !== 1 && (
                <span className="text-[11px] font-medium text-[#8B7CFF] bg-[#24203C] px-2.5 py-0.5 rounded-full border border-[#8B7CFF]/30 inline-flex items-center gap-1">
                  <Gauge className="h-3 w-3" />
                  Calibrated at {activePaceMultiplier}x pace
                </span>
              )}
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-3 gap-3 pt-2 border-t border-[#1F2430] text-center">
              <div className="p-2.5 rounded-lg bg-[#151821] border border-[#242936]">
                <span className="block text-[11px] text-[#70798B] font-medium mb-1">Projected Finish</span>
                <span className="text-xs font-mono font-semibold text-[#F4F5F8]">
                  {simulatedPace.projectedCompletionDate || '—'}
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#151821] border border-[#242936]">
                <span className="block text-[11px] text-[#70798B] font-medium mb-1">Remaining Work</span>
                <span className="text-xs font-mono font-semibold text-[#8B7CFF]">
                  {simulatedPace.remainingWorkHours?.toFixed(1) || '0.0'} hrs
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#151821] border border-[#242936]">
                <span className="block text-[11px] text-[#70798B] font-medium mb-1">Required Pace</span>
                <span className="text-xs font-mono font-semibold text-[#34D399]">
                  {simulatedPace.requiredHoursPerDay?.toFixed(1) || '0.0'} h/day
                </span>
              </div>
            </div>
          </div>

          {/* 3 Levers Section */}
          <div className="space-y-5">
            {/* Lever 1: Daily Focus Hours (Sprint) */}
            <div className="rounded-xl border border-[#282E3B] bg-[#12141C] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#24203C] text-[#8B7CFF]">
                    <TrendingUp className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#F4F5F8]">Lever 1: Daily Study Pace</h3>
                    <p className="text-[11px] text-[#969DAD]">Increase daily hours to finish on time</p>
                  </div>
                </div>
                <span className="text-sm font-bold font-mono text-[#8B7CFF] bg-[#24203C] px-2.5 py-1 rounded-lg border border-[#8B7CFF]/30">
                  {hoursPerDay} hrs/day
                </span>
              </div>

              {/* Slider */}
              <div className="space-y-1.5 pt-1">
                <input
                  type="range"
                  min="1"
                  max={maxHoursSlider}
                  step="1"
                  value={hoursPerDay}
                  onChange={(e) => setHoursPerDay(parseInt(e.target.value, 10))}
                  className="w-full h-1.5 bg-[#202530] rounded-lg appearance-none cursor-pointer accent-[#8B7CFF]"
                />
                <div className="flex justify-between text-[10px] text-[#70798B] font-mono px-0.5">
                  <span>1h</span>
                  <span>2h</span>
                  <span>4h</span>
                  <span>6h</span>
                  <span>{maxHoursSlider}h</span>
                </div>
              </div>

              {/* Quick Preset Buttons */}
              <div className="flex items-center gap-2 pt-1">
                {[1, 2, 3, 4].map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setHoursPerDay(h)}
                    className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-all ${
                      hoursPerDay === h
                        ? 'bg-[#8B7CFF] text-[#090B10] font-bold'
                        : 'bg-[#1B1F2A] text-[#969DAD] hover:text-[#F4F5F8] border border-[#282E3B]'
                    }`}
                  >
                    {h}h/day
                  </button>
                ))}
              </div>
            </div>

            {/* Lever 2: Target Date Extension (Extend) */}
            <div className="rounded-xl border border-[#282E3B] bg-[#12141C] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1E2638] text-[#60A5FA]">
                    <Calendar className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#F4F5F8]">Lever 2: Adjust Target Deadline</h3>
                    <p className="text-[11px] text-[#969DAD]">Push deadline forward to maintain current pace</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-1">
                <input
                  type="date"
                  value={targetDate}
                  min={tomorrowStr}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="bg-[#1B1F2A] border border-[#282E3B] rounded-xl px-3 py-2 text-xs text-[#F4F5F8] font-mono focus:outline-none focus:border-[#8B7CFF]"
                />

                {initialPace.projectedCompletionDate && initialPace.projectedCompletionDate > todayStr && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setTargetDate(initialPace.projectedCompletionDate)}
                    className="text-xs border-[#282E3B] text-[#969DAD] hover:text-[#F4F5F8] hover:bg-[#1B1F2A] h-9"
                  >
                    Use Projected: {initialPace.projectedCompletionDate}
                  </Button>
                )}
              </div>
            </div>

            {/* Lever 3: Trim Non-Core Drill Tasks (Scope) */}
            {prunableTasks.length > 0 && (
              <div className="rounded-xl border border-[#282E3B] bg-[#12141C] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2B1B2A] text-[#F472B6]">
                      <Scissors className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-[#F4F5F8]">Lever 3: Trim Non-Core Drills</h3>
                      <p className="text-[11px] text-[#969DAD]">
                        Skip optional practice problems to reclaim {selectedTrimHours}h
                      </p>
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleToggleAll(prunableTasks, selectedTaskIds, setSelectedTaskIds)}
                    className="text-xs text-[#8B7CFF] hover:bg-[#24203C] h-7 px-2"
                  >
                    {selectedTaskIds.size === prunableTasks.length ? 'Clear All' : 'Select All'}
                  </Button>
                </div>

                {renderTaskChecklist(
                  prunableTasks,
                  selectedTaskIds,
                  (id) => setSelectedTaskIds((prev) => toggleIdInSet(prev, id)),
                  'pink'
                )}
              </div>
            )}

            {/* Lever 4: Restore Previously Skipped Tasks */}
            {skippedTasks.length > 0 && (
              <div className="rounded-xl border border-[#282E3B] bg-[#12141C] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#162B23] text-[#34D399]">
                      <Undo2 className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-[#F4F5F8]">Restore Skipped Tasks</h3>
                      <p className="text-[11px] text-[#969DAD]">
                        Add previously skipped tasks back (+{selectedRestoreHours}h)
                      </p>
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleToggleAll(skippedTasks, restoreTaskIds, setRestoreTaskIds)}
                    className="text-xs text-[#34D399] hover:bg-[#162B23] h-7 px-2"
                  >
                    {restoreTaskIds.size === skippedTasks.length ? 'Clear All' : 'Select All'}
                  </Button>
                </div>

                {renderTaskChecklist(
                  skippedTasks,
                  restoreTaskIds,
                  (id) => setRestoreTaskIds((prev) => toggleIdInSet(prev, id)),
                  'emerald'
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between border-t border-[#282E3B] px-6 py-4 bg-[#11131A]">
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-xs text-[#969DAD] hover:text-[#F4F5F8]"
          >
            Cancel
          </Button>

          <Button
            size="sm"
            onClick={handleApplyRebalance}
            disabled={isSubmitting}
            className="h-10 px-5 rounded-xl font-semibold gap-2 bg-[#8B7CFF] hover:bg-[#9B8EFF] text-[#090B10] shadow-md shadow-[#8B7CFF]/20"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Applying Rebalance...
              </>
            ) : (
              <>
                Apply Rebalance & Save Plan
                <ArrowRight className="h-3.5 w-3.5" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default RebalanceModal;
