import { useEffect, useState } from 'react';
import { 
  Sparkles, 
  Target, 
  Clock, 
  Compass, 
  Loader2, 
  AlertCircle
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
import { LearningUnitItem } from './LearningUnitItem';

interface RoadmapViewProps {
  goalId: number;
  goalTitle: string;
  goalDomain?: string;
  useMockData?: boolean;
  onRoadmapLoaded?: (roadmap: RoadmapResponseDTO) => void;
  onTasksChanged?: (tasks: TaskResponseDTO[]) => void;
}

export function RoadmapView({
  goalId,
  goalTitle,
  goalDomain,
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

    // Snapshot previous state for rollback on error
    const previousRoadmap = roadmap;

    // Optimistic state update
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
      } catch (err) {
        console.error("Error updating task status:", err);
        // Rollback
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

  // Loading state
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl border border-border bg-card/40">
        <Loader2 className="h-8 w-8 text-primary animate-spin mb-3" />
        <p className="text-sm font-medium text-muted-foreground">Loading curriculum & roadmap...</p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex items-center gap-3 p-4 rounded-xl border border-destructive/20 bg-destructive/10 text-destructive text-sm">
        <AlertCircle className="h-5 w-5 shrink-0" />
        <p>{error}</p>
        <Button variant="outline" size="sm" onClick={() => handleGenerateStarter()} className="ml-auto text-xs">
          Retry
        </Button>
      </div>
    );
  }

  // No Roadmap yet: Prompt to initialize
  if (!roadmap || !roadmap.units || roadmap.units.length === 0) {
    return (
      <div className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-b from-card to-card/50 p-8 sm:p-12 text-center shadow-sm">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,hsl(var(--primary)/0.08),transparent_60%)] pointer-events-none" />
        
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-5 shadow-inner">
          <Compass className="h-7 w-7" />
        </div>

        <h3 className="text-2xl sm:text-3xl font-heading font-bold tracking-tight text-foreground mb-3">
          No Roadmap Initialized Yet
        </h3>

        <p className="mx-auto max-w-md text-sm sm:text-base text-muted-foreground mb-8 leading-relaxed">
          Break down <span className="font-semibold text-foreground">"{goalTitle}"</span> into sequential learning topics, curated coding challenges, and daily drills.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button
            size="lg"
            onClick={handleGenerateStarter}
            disabled={generating}
            className="w-full sm:w-auto h-12 px-6 rounded-full font-semibold gap-2 shadow-md shadow-primary/20 bg-primary hover:bg-primary/90 text-primary-foreground transition-all duration-300"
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
      </div>
    );
  }

  // Calculate Roadmap stats
  const allTasks = roadmap.units.flatMap((u) => u.tasks || []);
  const totalTasks = allTasks.length;
  const completedTasks = allTasks.filter((t) => t.status === 'COMPLETED').length;
  const overallProgress = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);
  const totalEstimatedMinutes = allTasks.reduce((acc, t) => acc + (t.estimatedDurationMinutes || 0), 0);
  const totalHours = (totalEstimatedMinutes / 60).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Roadmap Header Card */}
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2.5 py-0.5 rounded-full">
                <Target className="h-3 w-3" />
                Active Curriculum
              </span>
              <span className="text-xs text-muted-foreground font-medium flex items-center gap-1">
                <Clock className="h-3 w-3" />
                ~{totalHours} hrs total
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-heading font-bold text-foreground">
              {goalTitle}
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              {roadmap.units.length} Core Topics • {totalTasks} Step-by-Step Tasks
            </p>
          </div>

          {/* Overall Completion Progress */}
          <div className="flex items-center gap-4 bg-secondary/50 border border-border/80 px-4 py-3 rounded-xl min-w-[200px]">
            <div className="flex-1">
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-muted-foreground">Curriculum Progress</span>
                <span className="text-foreground">{overallProgress}%</span>
              </div>
              <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                  style={{ width: `${overallProgress}%` }}
                />
              </div>
            </div>
            <span className="text-xs font-bold text-muted-foreground shrink-0">
              {completedTasks}/{totalTasks}
            </span>
          </div>
        </div>
      </div>

      {/* Units List */}
      <div className="space-y-4">
        {roadmap.units.map((unit, index) => (
          <LearningUnitItem
            key={unit.id}
            unit={unit}
            index={index}
            onTaskStatusChange={handleTaskStatusChange}
            onTaskAdded={handleTaskAdded}
          />
        ))}
      </div>
    </div>
  );
}
