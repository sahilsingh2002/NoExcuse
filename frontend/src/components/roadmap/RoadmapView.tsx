import { useEffect, useState, useMemo } from 'react';
import { 
  Sparkles, 
  Target, 
  Clock, 
  Compass, 
  Loader2, 
  AlertCircle,
  Calendar,
  Zap,
  Briefcase
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
  RoadmapResponseDTO, 
  fetchRoadmapByGoalId, 
  createRoadmapForGoal, 
  getCuratedStarterRoadmap, 
  DEMO_ROADMAP 
} from '@/lib/roadmap';
import { updateTaskStatus, TaskResponseDTO, TaskStatus } from '@/lib/tasks';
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

  // Load roadmap from backend
  useEffect(() => {
    if (useMockData) {
      setRoadmap(DEMO_ROADMAP);
      setLoading(false);
      return;
    }

    let isMounted = true;
    const loadRoadmap = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchRoadmapByGoalId(goalId);
        if (isMounted) {
          setRoadmap(data);
          if (data && onRoadmapLoaded) onRoadmapLoaded(data);
          if (data && onTasksChanged) {
            const allTasks = data.units.flatMap((u) => u.tasks || []);
            onTasksChanged(allTasks);
          }
        }
      } catch (err: any) {
        if (isMounted) {
          console.error("Failed to load roadmap:", err);
          setError("Could not load roadmap for this goal.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadRoadmap();
    return () => {
      isMounted = false;
    };
  }, [goalId, useMockData]);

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
  const handleTaskStatusChange = async (taskId: number, newStatus: TaskStatus) => {
    if (!roadmap) return;

    const previousRoadmap = roadmap;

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
        await updateTaskStatus(taskId, newStatus);
        if (newStatus === 'COMPLETED') {
          toast.success("Task completed! Roadmap progress updated.");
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

  // Calculate Roadmap stats & next recommended task
  const { allTasks, completedTasks, overallProgress, totalHours, nextTaskId } = useMemo(() => {
    if (!roadmap || !roadmap.units) {
      return { allTasks: [], completedTasks: 0, overallProgress: 0, totalHours: '0.0', nextTaskId: null };
    }
    const tasks = roadmap.units.flatMap((u) => u.tasks || []);
    const completed = tasks.filter((t) => t.status === 'COMPLETED').length;
    const progress = tasks.length === 0 ? 0 : Math.round((completed / tasks.length) * 100);
    const totalMinutes = tasks.reduce((acc, t) => acc + (t.estimatedDurationMinutes || 0), 0);
    const hours = (totalMinutes / 60).toFixed(1);
    const next = tasks.find((t) => t.status !== 'COMPLETED')?.id ?? null;
    return {
      allTasks: tasks,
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
            </div>

            <h1 className="text-xl sm:text-2xl font-semibold text-[#F4F5F8]">
              {goalTitle}
            </h1>
            <p className="text-xs text-[#969DAD]">
              {roadmap.units.length} Core Topics • {allTasks.length} Tasks Sequential Path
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
                {completedTasks}/{allTasks.length}
              </span>
              <span className="block text-[10px] text-[#70798B]">tasks done</span>
            </div>
          </div>
        </div>
      </div>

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
    </div>
  );
}

export default RoadmapView;
