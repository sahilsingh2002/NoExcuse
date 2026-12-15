import { useEffect, useState, useMemo, useCallback } from 'react';
import { 
  Sparkles, 
  Target, 
  Clock, 
  Compass, 
  Loader2, 
  AlertCircle,
  Calendar,
  Zap,
  Briefcase,
  AlertTriangle,
  RotateCcw,
  Gauge
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
  RoadmapResponseDTO, 
  fetchRoadmapByGoalId, 
  createRoadmapForGoal, 
  getCuratedStarterRoadmap, 
  DEMO_ROADMAP 
} from '@/lib/roadmap';
import { updateTaskStatus, TaskResponseDTO, TaskStatus, isActiveCurriculumTask, isPendingActionableTask } from '@/lib/tasks';
import { fetchGoalPace, GoalPaceResponseDTO, invalidateGoalsCache } from '@/lib/goals';
import { RebalanceModal } from './RebalanceModal';
import { toast } from 'sonner';
import { LearningUnitItem } from './LearningUnitItem';

interface RoadmapViewProps {
  goalId: number;
  goalTitle: string;
  goalDomain?: string;
  targetDate?: string;
  hoursPerDay?: number;
  useMockData?: boolean;
  onRoadmapLoaded?: (roadmap: RoadmapResponseDTO) => void;
  onTasksChanged?: (tasks: TaskResponseDTO[]) => void;
}

const DOMAIN_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  INTERVIEW_PREP: Target,
  LEARN_TECHNOLOGY: Zap,
  CAREER_SWITCH: Briefcase,
};

export function RoadmapView({
  goalId,
  goalTitle,
  goalDomain,
  targetDate,
  hoursPerDay,
  useMockData = false,
  onRoadmapLoaded,
  onTasksChanged,
}: RoadmapViewProps) {
  const [roadmap, setRoadmap] = useState<RoadmapResponseDTO | null>(
    useMockData ? DEMO_ROADMAP : null
  );
  const [loading, setLoading] = useState(!useMockData);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Phase 2: Adaptive Pace & Rebalance state
  const [pace, setPace] = useState<GoalPaceResponseDTO | null>(null);
  const [rebalanceModalOpen, setRebalanceModalOpen] = useState(false);

  // Load pace helper
  const loadPace = useCallback(async () => {
    if (useMockData) return;
    try {
      const paceData = await fetchGoalPace(goalId);
      setPace(paceData);
    } catch (err) {
      console.warn("Could not fetch goal pace:", err);
    }
  }, [goalId, useMockData]);

  // Load roadmap & pace from backend
  const loadRoadmap = useCallback(async () => {
    if (useMockData) {
      setRoadmap(DEMO_ROADMAP);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const [roadmapData] = await Promise.all([
        fetchRoadmapByGoalId(goalId),
        loadPace(),
      ]);

      setRoadmap(roadmapData);
      if (roadmapData && onRoadmapLoaded) onRoadmapLoaded(roadmapData);
      if (roadmapData && onTasksChanged) {
        const allTasks = roadmapData.units.flatMap((u) => u.tasks || []);
        onTasksChanged(allTasks);
      }
    } catch (err: any) {
      console.error("Failed to load roadmap:", err);
      setError("Could not load roadmap for this goal.");
    } finally {
      setLoading(false);
    }
  }, [goalId, useMockData, onRoadmapLoaded, onTasksChanged, loadPace]);

  useEffect(() => {
    loadRoadmap();
  }, [loadRoadmap]);

  // Generate 1-click starter roadmap
  const handleGenerateStarter = async () => {
    if (useMockData) {
      setRoadmap(DEMO_ROADMAP);
      return;
    }

    setGenerating(true);
    setError(null);
    try {
      const template = getCuratedStarterRoadmap(goalDomain, goalTitle);
      const created = await createRoadmapForGoal(goalId, template);
      setRoadmap(created);
      if (onRoadmapLoaded) onRoadmapLoaded(created);
      if (onTasksChanged) {
        const allTasks = created.units.flatMap((u) => u.tasks || []);
        onTasksChanged(allTasks);
      }
    } catch (err: any) {
      console.error("Failed to generate starter roadmap:", err);
      setError(err?.response?.data?.message || "Failed to initialize roadmap.");
    } finally {
      setGenerating(false);
    }
  };

  // Optimistic task status change handler
  const handleTaskStatusChange = async (taskId: number, newStatus: TaskStatus, recallPassed?: boolean) => {
    if (!roadmap) return;

    const previousRoadmap = roadmap;
    const previousStatus = roadmap.units
      .flatMap((u) => u.tasks || [])
      .find((t) => t.id === taskId)?.status;

    const updatedUnits = roadmap.units.map((unit) => ({
      ...unit,
      tasks: unit.tasks.map((task) =>
        task.id === taskId ? { ...task, status: newStatus } : task
      ),
    }));

    const nextRoadmap = { ...roadmap, units: updatedUnits };
    setRoadmap(nextRoadmap);

    if (onTasksChanged) {
      onTasksChanged(nextRoadmap.units.flatMap((u) => u.tasks || []));
    }

    if (!useMockData) {
      try {
        await updateTaskStatus(taskId, newStatus, undefined, recallPassed);
        invalidateGoalsCache();
        await loadPace();
        if (newStatus === 'COMPLETED') {
          toast.success("Task completed! Roadmap progress updated.");
        } else if (previousStatus === 'SKIPPED' && newStatus === 'TODO') {
          toast.success("Task restored to active curriculum.");
        } else {
          toast.info("Task marked incomplete.");
        }
      } catch (err: any) {
        console.error("Error updating task status:", err);
        toast.error(err?.response?.data?.message || "Failed to update task status.");
        setRoadmap(previousRoadmap);
        if (onTasksChanged) {
          onTasksChanged(previousRoadmap.units.flatMap((u) => u.tasks || []));
        }
      }
    }
  };

  // Handle task added dynamically to a unit
  const handleTaskAdded = (unitId: number, newTask: TaskResponseDTO) => {
    if (!roadmap) return;
    toast.success("New task added to curriculum topic!");
    const updatedUnits = roadmap.units.map((unit) => {
      if (unit.id === unitId) {
        return {
          ...unit,
          tasks: [...(unit.tasks || []), newTask],
        };
      }
      return unit;
    });

    const nextRoadmap = { ...roadmap, units: updatedUnits };
    setRoadmap(nextRoadmap);
    if (onTasksChanged) {
      onTasksChanged(nextRoadmap.units.flatMap((u) => u.tasks || []));
    }
  };

  // Handle task updated dynamically
  const handleTaskUpdated = (unitId: number, updatedTask: TaskResponseDTO) => {
    if (!roadmap) return;
    const updatedUnits = roadmap.units.map((unit) => {
      if (unit.id === unitId) {
        return {
          ...unit,
          tasks: (unit.tasks || []).map((t) => (t.id === updatedTask.id ? updatedTask : t)),
        };
      }
      return unit;
    });

    const nextRoadmap = { ...roadmap, units: updatedUnits };
    setRoadmap(nextRoadmap);
    if (onTasksChanged) {
      onTasksChanged(nextRoadmap.units.flatMap((u) => u.tasks || []));
    }
  };

  // Handle task deleted dynamically
  const handleTaskDeleted = (unitId: number, taskId: number) => {
    if (!roadmap) return;
    const updatedUnits = roadmap.units.map((unit) => {
      if (unit.id === unitId) {
        return {
          ...unit,
          tasks: (unit.tasks || []).filter((t) => t.id !== taskId),
        };
      }
      return unit;
    });

    const nextRoadmap = { ...roadmap, units: updatedUnits };
    setRoadmap(nextRoadmap);
    if (onTasksChanged) {
      onTasksChanged(nextRoadmap.units.flatMap((u) => u.tasks || []));
    }
  };

  // Calculate Roadmap stats & next recommended task (excluding SKIPPED/CANCELLED)
  const { activeTaskCount, skippedCount, completedTasks, overallProgress, totalHours, nextTaskId } = useMemo(() => {
    if (!roadmap || !roadmap.units) {
      return { activeTaskCount: 0, skippedCount: 0, completedTasks: 0, overallProgress: 0, totalHours: '0.0', nextTaskId: null };
    }
    const tasks = roadmap.units.flatMap((u) => u.tasks || []);
    const activeTasks = tasks.filter((t) => isActiveCurriculumTask(t.status));
    const skipped = tasks.filter((t) => t.status === 'SKIPPED').length;
    const completed = activeTasks.filter((t) => t.status === 'COMPLETED').length;
    const progress = activeTasks.length === 0 ? 0 : Math.round((completed / activeTasks.length) * 100);
    const totalMinutes = activeTasks.reduce((acc, t) => acc + (t.estimatedDurationMinutes || 0), 0);
    const hours = (totalMinutes / 60).toFixed(1);
    const next = tasks.find((t) => isPendingActionableTask(t.status))?.id ?? null;
    return {
      activeTaskCount: activeTasks.length,
      skippedCount: skipped,
      completedTasks: completed,
      overallProgress: progress,
      totalHours: hours,
      nextTaskId: next,
    };
  }, [roadmap]);

  // Loading state
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-16 text-center rounded-2xl border border-[#282E3B] bg-[#151821]">
        <Loader2 className="h-8 w-8 text-[#8B7CFF] animate-spin mb-3" />
        <p className="text-sm font-medium text-[#969DAD]">Loading curriculum & roadmap...</p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex items-center gap-3 p-4 rounded-xl border border-[#F87171]/20 bg-[#F87171]/10 text-[#F87171] text-sm">
        <AlertCircle className="h-5 w-5 shrink-0" />
        <p>{error}</p>
        <Button variant="outline" size="sm" onClick={() => handleGenerateStarter()} className="ml-auto text-xs border-[#F87171]/30">
          Retry
        </Button>
      </div>
    );
  }

  // No Roadmap yet: Prompt to initialize
  if (!roadmap || !roadmap.units || roadmap.units.length === 0) {
    return (
      <div className="relative overflow-hidden rounded-2xl border border-[#282E3B] bg-[#151821] p-8 sm:p-12 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#24203C] text-[#8B7CFF] mb-5 border border-[#8B7CFF]/30">
          <Compass className="h-7 w-7" />
        </div>

        <h3 className="text-2xl font-semibold text-[#F4F5F8] mb-2">
          No Roadmap Initialized Yet
        </h3>

        <p className="mx-auto max-w-md text-sm text-[#969DAD] mb-8 leading-relaxed">
          Break down <span className="font-semibold text-[#F4F5F8]">"{goalTitle}"</span> into sequential learning topics, curated challenges, and daily tasks.
        </p>

        <Button
          size="lg"
          onClick={handleGenerateStarter}
          disabled={generating}
          className="h-11 px-6 rounded-xl font-semibold gap-2 bg-[#8B7CFF] hover:bg-[#9B8EFF] text-[#090B10] transition-all shadow-md shadow-[#8B7CFF]/20"
        >
          {generating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Generating Curriculum...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Initialize Starter Roadmap
            </>
          )}
        </Button>
      </div>
    );
  }

  const DomainIcon = DOMAIN_ICONS[goalDomain?.toUpperCase() || ''] || Target;

  return (
    <div className="space-y-6">
      {/* 8.1 Compact Goal Header Card */}
      <div className="rounded-2xl border border-[#282E3B] bg-[#151821] p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#8B7CFF] bg-[#24203C] px-2.5 py-0.5 rounded-full border border-[#8B7CFF]/30">
                <DomainIcon className="h-3 w-3" />
                {goalDomain?.replace('_', ' ') || 'Curriculum Roadmap'}
              </span>

              {targetDate && (
                <span className="text-xs text-[#969DAD] flex items-center gap-1 font-medium">
                  <Calendar className="h-3 w-3 text-[#70798B]" />
                  Target: {targetDate}
                </span>
              )}

              <span className="text-xs text-[#969DAD] flex items-center gap-1 font-medium">
                <Clock className="h-3 w-3 text-[#70798B]" />
                ~{totalHours} hrs total
              </span>

              {hoursPerDay && (
                <span className="text-xs text-[#969DAD] font-medium">
                  • {hoursPerDay}h/day
                </span>
              )}

              {pace && (
                <button
                  type="button"
                  onClick={() => setRebalanceModalOpen(true)}
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full border transition-all cursor-pointer ${
                    pace.status === 'ON_TRACK'
                      ? 'bg-[#162B23] text-[#34D399] border-[#34D399]/30 hover:bg-[#162B23]/80'
                      : pace.status === 'BEHIND'
                      ? 'bg-[#2B2316] text-[#FBBF24] border-[#FBBF24]/40 hover:bg-[#2B2316]/80'
                      : 'bg-[#2E1818] text-[#F87171] border-[#F87171]/40 hover:bg-[#2E1818]/80'
                  }`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  {pace.status === 'ON_TRACK' && 'On Track'}
                  {pace.status === 'BEHIND' && 'Behind Schedule'}
                  {pace.status === 'DEADLINE_AT_RISK' && 'Deadline at Risk'}
                  {(pace.skippedTasks?.length ?? 0) > 0 && ` • ${pace.skippedTasks!.length} Skipped`}
                  <RotateCcw className="h-3 w-3 ml-0.5 opacity-70" />
                </button>
              )}

              {pace?.paceMultiplier !== undefined && pace.paceMultiplier !== 1 && (
                <span
                  className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#24203C] text-[#8B7CFF] border border-[#8B7CFF]/30"
                  title="Remaining hours are scaled by your actual vs. estimated completion speed"
                >
                  <Gauge className="h-3 w-3" />
                  {pace.paceMultiplier}x pace
                </span>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl font-semibold text-[#F4F5F8]">
              {goalTitle}
            </h1>
            <p className="text-xs text-[#969DAD]">
              {roadmap.units.length} Core Topics • {activeTaskCount} Active Tasks
              {skippedCount > 0 && ` • ${skippedCount} Skipped`}
            </p>
          </div>

          {/* Progress summary card */}
          <div className="flex items-center gap-4 bg-[#0D0F15] border border-[#202530] px-4 py-3.5 rounded-xl min-w-[220px]">
            <div className="flex-1">
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span className="text-[#969DAD]">Execution Progress</span>
                <span className="text-[#F4F5F8] font-mono">{overallProgress}%</span>
              </div>
              <div className="h-2 w-full bg-[#1B1F2A] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#34D399] rounded-full transition-all duration-500"
                  style={{ width: `${overallProgress}%` }}
                />
              </div>
            </div>
            <div className="text-right shrink-0">
              <span className="text-xs font-bold text-[#F4F5F8] font-mono">
                {completedTasks}/{activeTaskCount}
              </span>
              <span className="block text-[10px] text-[#70798B]">tasks done</span>
            </div>
          </div>
        </div>
      </div>

      {/* Phase 2: Pace Alert Banner */}
      {pace && pace.status !== 'ON_TRACK' && (
        <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          pace.status === 'DEADLINE_AT_RISK'
            ? 'bg-[#2E1818]/60 border-[#F87171]/30 text-[#F87171]'
            : 'bg-[#2B2316]/60 border-[#FBBF24]/30 text-[#FBBF24]'
        }`}>
          <div className="flex items-center gap-3">
            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
              pace.status === 'DEADLINE_AT_RISK' ? 'bg-[#3D1D1D] text-[#F87171]' : 'bg-[#3B301A] text-[#FBBF24]'
            }`}>
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-[#F4F5F8]">
                {pace.status === 'DEADLINE_AT_RISK' ? 'Target Deadline at Risk' : 'Roadmap Behind Schedule'}
              </h4>
              <p className="text-xs text-[#969DAD] mt-0.5">
                {pace.status === 'DEADLINE_AT_RISK'
                  ? `At current pace, projected finish is ${pace.projectedCompletionDate}. You need ${pace.requiredHoursPerDay?.toFixed(1)}h/day to finish on schedule.`
                  : `You need ~${pace.requiredHoursPerDay?.toFixed(1)}h/day to stay on schedule for your target date.`}
                {pace.paceMultiplier !== undefined && pace.paceMultiplier !== 1 && ` • Calibrated at ${pace.paceMultiplier}x speed`}
                {pace.pastSkippedDays > 0 && ` (${pace.pastSkippedDays} inactive day${pace.pastSkippedDays === 1 ? '' : 's'} logged)`}
              </p>
            </div>
          </div>
          <Button
            size="sm"
            onClick={() => setRebalanceModalOpen(true)}
            className="h-9 px-4 text-xs font-semibold rounded-xl shrink-0 gap-1.5 bg-[#8B7CFF] hover:bg-[#9B8EFF] text-[#090B10] shadow-md shadow-[#8B7CFF]/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Rebalance Pace
          </Button>
        </div>
      )}

      {/* 8.2 & 8.3 Units & Topics List */}
      <div className="space-y-4">
        {roadmap.units.map((unit, index) => (
          <LearningUnitItem
            key={unit.id}
            unit={unit}
            index={index}
            nextTaskId={nextTaskId}
            onTaskStatusChange={handleTaskStatusChange}
            onTaskAdded={handleTaskAdded}
            onTaskUpdated={handleTaskUpdated}
            onTaskDeleted={handleTaskDeleted}
          />
        ))}
      </div>
      {/* Phase 2: Rebalance Modal */}
      {pace && (
        <RebalanceModal
          goalId={goalId}
          initialPace={pace}
          currentTargetDate={targetDate}
          isOpen={rebalanceModalOpen}
          onClose={() => setRebalanceModalOpen(false)}
          onRebalanced={(newPace) => {
            setPace(newPace);
            loadRoadmap();
          }}
        />
      )}
    </div>
  );
}

export default RoadmapView;
