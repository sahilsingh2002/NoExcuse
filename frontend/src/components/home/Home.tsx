import { useEffect, useState } from "react";
import { Button } from "../ui/button";
import { 
  PlusCircle, 
  Zap, 
  Briefcase, 
  Target, 
  Clock, 
  CheckCircle2, 
  Flame, 
  Loader2, 
  Sparkles, 
  ArrowRight, 
  Play, 
  Check 
} from "lucide-react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { fetchUserGoals, GoalResponseDTO } from "@/lib/goals";
import type { RootState } from "@/redux/store";
import { updateTaskStatus, fetchStreak, startFocusSession } from "@/lib/tasks";
import { cn } from "@/lib/utils";

const IMAGES = {
  empty: new URL("../../assets/home/empty.png", import.meta.url).href,
  empty_dark: new URL("../../assets/home/empty-dark.png", import.meta.url).href,
};

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

const getFormattedDate = () => {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric'
  });
};

const getDomainIcon = (domain?: string) => {
  switch (domain?.toUpperCase()) {
    case "INTERVIEW_PREP": return Target;
    case "LEARN_TECHNOLOGY": return Zap;
    case "CAREER_SWITCH": return Briefcase;
    default: return Target;
  }
};

const getDomainBadge = (domain?: string) => {
  switch (domain?.toUpperCase()) {
    case "INTERVIEW_PREP": return "bg-[#24203C] text-[#8B7CFF] border-[#8B7CFF]/30";
    case "LEARN_TECHNOLOGY": return "bg-[#162B23] text-[#34D399] border-[#34D399]/30";
    case "CAREER_SWITCH": return "bg-[#2B2316] text-[#FBBF24] border-[#FBBF24]/30";
    default: return "bg-[#1B1F2A] text-[#969DAD] border-[#282E3B]";
  }
};

const MOCK_GOALS: GoalResponseDTO[] = [
  {
    id: 1,
    title: "Crack FAANG Interviews",
    description: "Master all primary DSA patterns, System Design principles, and behavioral answers.",
    domain: "INTERVIEW_PREP",
    hoursPerDay: 2,
    status: "ACTIVE",
    difficultyLevel: "HARD",
    targetDate: "2026-12-31",
    createdAt: "2026-10-01T00:00:00",
    userId: 1,
    progress: 30,
    nextTaskId: 102,
    nextTaskTitle: "Group Anagrams — Sorted Key Strategy",
    nextTaskDurationMinutes: 35
  },
  {
    id: 2,
    title: "Learn React Internals & Fiber",
    description: "Deep dive into concurrent mode, scheduling algorithms, and reconciliation.",
    domain: "LEARN_TECHNOLOGY",
    hoursPerDay: 1.5,
    status: "ACTIVE",
    difficultyLevel: "MEDIUM",
    targetDate: "2026-11-20",
    createdAt: "2026-10-05T00:00:00",
    userId: 1,
    progress: 45,
    nextTaskId: 201,
    nextTaskTitle: "Build Custom Mini React Fiber Engine",
    nextTaskDurationMinutes: 45
  }
];

export default function Home() {
  const user = useSelector((state: RootState) => state.user);
  const navigate = useNavigate();

  const [realGoals, setRealGoals] = useState<GoalResponseDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [useMockData, setUseMockData] = useState(false);
  const [streakDays, setStreakDays] = useState<number>(0);
  const [completingTaskId, setCompletingTaskId] = useState<number | null>(null);
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'ACTIVE' | 'COMPLETED'>('ALL');

  const loadStreak = async () => {
    try {
      const data = await fetchStreak();
      setStreakDays(data.streakDays);
    } catch (err) {
      console.warn("Unable to load streak from backend:", err);
    }
  };

  const loadGoals = async () => {
    try {
      const data = await fetchUserGoals();
      setRealGoals(data);
    } catch (err) {
      console.warn("Unable to load goals from backend:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGoals();
    loadStreak();

    const handleUpdate = () => {
      loadGoals();
      loadStreak();
    };
    window.addEventListener("goals-updated", handleUpdate);
    return () => {
      window.removeEventListener("goals-updated", handleUpdate);
    };
  }, []);

  const handleQuickCompleteTask = async (e: React.MouseEvent, taskId: number) => {
    e.stopPropagation();
    if (useMockData) {
      toast.info("Demo task completed (mock mode)");
      return;
    }

    try {
      setCompletingTaskId(taskId);
      await updateTaskStatus(taskId, 'COMPLETED');
      toast.success("Task marked completed! Progress updated.");
      await Promise.all([loadGoals(), loadStreak()]);
    } catch (err: any) {
      console.error("Failed to complete task:", err);
      toast.error(err?.response?.data?.message || "Failed to update task status");
    } finally {
      setCompletingTaskId(null);
    }
  };

  if (loading) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-3 bg-[#090B10]">
        <div className="h-8 w-8 rounded-full border-2 border-[#8B7CFF]/20 border-t-[#8B7CFF] animate-spin" />
        <p className="text-xs text-[#70798B] font-medium tracking-wide">Loading workspace...</p>
      </div>
    );
  }

  const allGoals = useMockData ? MOCK_GOALS : realGoals;
  const filteredGoals = allGoals.filter(g => {
    if (activeFilter === 'ACTIVE') return (g.progress ?? 0) < 100;
    if (activeFilter === 'COMPLETED') return (g.progress ?? 0) === 100;
    return true;
  });

  // Pick top priority task for "Today's Focus"
  const priorityGoalWithTask = allGoals.find(g => !!g.nextTaskId);

  // Overall Daily stats derived from real goals
  const totalPlannedHours = allGoals.reduce((acc, g) => acc + (g.hoursPerDay || 1), 0);
  const completedGoalsCount = allGoals.filter(g => (g.progress ?? 0) === 100).length;

  if (allGoals.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 bg-[#090B10] animate-fade-in text-center">
        <div className="relative mb-6">
          <img src={IMAGES.empty_dark} alt="empty" className="h-40 opacity-80" />
        </div>
        <h2 className="text-2xl font-heading font-semibold text-[#F4F5F8] tracking-tight">
          No learning goals defined yet.
        </h2>
        <p className="mt-2 text-[#969DAD] max-w-sm text-sm">
          Set up a target and NoExcuse will automatically create your step-by-step curriculum.
        </p>
        <Button
          className="mt-6 h-10 px-6 font-semibold bg-[#8B7CFF] hover:bg-[#9B8EFF] text-[#090B10] transition-colors rounded-xl"
          onClick={() => navigate("/goals/create")}
        >
          <PlusCircle className="h-4 w-4 mr-2" />
          Create First Goal
        </Button>
        <div className="mt-6">
          <button
            onClick={() => setUseMockData(true)}
            className="text-xs text-[#70798B] hover:text-[#969DAD] underline"
          >
            Explore with demo data
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 lg:p-12 max-w-5xl mx-auto space-y-10 animate-fade-in pb-24">
      {/* 6.1 Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#282E3B] pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#70798B] mb-1">
            <span>{getFormattedDate()}</span>
            <span>•</span>
            <span className="text-[#969DAD]">{getGreeting()}, {user.name || 'Sahil'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-heading font-semibold text-[#F4F5F8] tracking-tight">
            Today's Execution Workspace
          </h1>
          <p className="text-xs text-[#70798B] mt-0.5">
            Let's make today's progress count. Execution over reporting.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Streak indicator */}
          <div className="flex items-center gap-2 bg-[#151821] border border-[#282E3B] px-3.5 py-1.5 rounded-xl shadow-sm">
            <Flame className="h-4 w-4 text-[#FBBF24] fill-[#FBBF24]/20" />
            <div className="text-left">
              <span className="text-[10px] text-[#70798B] font-semibold uppercase tracking-wider block leading-none">
                Streak
              </span>
              <span className="text-xs font-bold text-[#F4F5F8] leading-tight">
                {useMockData ? 6 : streakDays} Days
              </span>
            </div>
          </div>

          {/* Create Goal Action */}
          <Button 
            onClick={() => navigate("/goals/create")} 
            className="h-9 px-4 rounded-xl font-semibold bg-[#8B7CFF] hover:bg-[#9B8EFF] text-[#090B10] gap-1.5 text-xs shadow-sm"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            New Goal
          </Button>
        </div>
      </div>

      {/* 6.2 Today's Focus — Primary Section (STRONGEST VISUAL EMPHASIS) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-[#8B7CFF] animate-pulse" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#969DAD]">
              Today's Focus
            </h2>
          </div>
          {priorityGoalWithTask && (
            <span className="text-xs text-[#70798B] font-medium">
              Daily Target: ~{priorityGoalWithTask.hoursPerDay || 2}h
            </span>
          )}
        </div>

        {priorityGoalWithTask ? (
          <div className="rounded-2xl border border-[#8B7CFF]/30 bg-gradient-to-r from-[#1B1F2A] to-[#151821] p-5 sm:p-6 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#8B7CFF]/5 rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
              <div className="space-y-2 max-w-2xl">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#24203C] text-[#8B7CFF] border border-[#8B7CFF]/20">
                    Goal: {priorityGoalWithTask.title}
                  </span>
                  {priorityGoalWithTask.nextTaskDurationMinutes && (
                    <span className="text-xs text-[#969DAD] flex items-center gap-1 font-medium">
                      <Clock className="h-3.5 w-3.5 text-[#70798B]" />
                      Estimated: {priorityGoalWithTask.nextTaskDurationMinutes} mins
                    </span>
                  )}
                </div>

                <h3 className="text-lg sm:text-xl font-heading font-semibold text-[#F4F5F8] tracking-tight">
                  {priorityGoalWithTask.nextTaskTitle}
                </h3>

                <p className="text-xs text-[#969DAD] line-clamp-2">
                  Part of the structured curriculum for {priorityGoalWithTask.title}. Complete this task to keep your {useMockData ? 6 : streakDays}-day streak active.
                </p>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
                <Button
                  onClick={() => {
                    if (priorityGoalWithTask?.nextTaskId) {
                      startFocusSession(priorityGoalWithTask.nextTaskId, navigate);
                    } else {
                      navigate('/my-day');
                    }
                  }}
                  size="sm"
                  className="h-9 px-4 text-xs font-semibold rounded-xl bg-[#8B7CFF] hover:bg-[#9B8EFF] text-[#090B10] gap-1.5 transition-all shadow-sm"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Start Focus Session
                </Button>

                <Button
                  disabled={completingTaskId === priorityGoalWithTask.nextTaskId}
                  onClick={(e) => handleQuickCompleteTask(e, priorityGoalWithTask.nextTaskId!)}
                  size="sm"
                  variant="outline"
                  className="h-9 px-3.5 text-xs font-semibold rounded-xl border-[#34D399]/40 bg-[#34D399]/10 text-[#34D399] hover:bg-[#34D399]/20 gap-1.5 transition-colors"
                >
                  {completingTaskId === priorityGoalWithTask.nextTaskId ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  )}
                  Mark Done
                </Button>

                <button
                  type="button"
                  onClick={() => navigate(`/goals/${priorityGoalWithTask.id}`)}
                  className="text-[11px] text-[#70798B] hover:text-[#8B7CFF] text-center sm:text-left font-medium underline-offset-4 hover:underline transition-colors px-1"
                >
                  View Roadmap →
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#282E3B] bg-[#151821]/50 p-6 text-center space-y-2">
            <CheckCircle2 className="h-6 w-6 text-[#34D399] mx-auto opacity-90" />
            <h3 className="text-sm font-semibold text-[#F4F5F8]">You're all caught up!</h3>
            <p className="text-xs text-[#70798B] max-w-sm mx-auto">
              No tasks pending for today. Explore your full roadmaps or plan your next curriculum session.
            </p>
          </div>
        )}
      </section>

      {/* 6.3 Daily Progress Summary */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl border border-[#282E3B] bg-[#151821] p-3.5">
          <span className="text-[11px] font-medium text-[#70798B] block uppercase tracking-wider">
            Daily Target
          </span>
          <span className="text-lg font-bold text-[#F4F5F8] mt-0.5 block">
            {totalPlannedHours} hrs
          </span>
        </div>
        <div className="rounded-xl border border-[#282E3B] bg-[#151821] p-3.5">
          <span className="text-[11px] font-medium text-[#70798B] block uppercase tracking-wider">
            Active Goals
          </span>
          <span className="text-lg font-bold text-[#F4F5F8] mt-0.5 block">
            {allGoals.length}
          </span>
        </div>
        <div className="rounded-xl border border-[#282E3B] bg-[#151821] p-3.5">
          <span className="text-[11px] font-medium text-[#70798B] block uppercase tracking-wider">
            Completed Goals
          </span>
          <span className="text-lg font-bold text-[#34D399] mt-0.5 block">
            {completedGoalsCount}
          </span>
        </div>
        <div className="rounded-xl border border-[#282E3B] bg-[#151821] p-3.5">
          <span className="text-[11px] font-medium text-[#70798B] block uppercase tracking-wider">
            Current Momentum
          </span>
          <span className="text-lg font-bold text-[#FBBF24] mt-0.5 block flex items-center gap-1">
            <Flame className="h-4 w-4 fill-current" />
            {useMockData ? 6 : streakDays}d Active
          </span>
        </div>
      </section>

      {/* 6.4 Active Goals Grid */}
      <section className="space-y-4 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-heading font-semibold text-[#F4F5F8] tracking-tight">
              Active Goals ({filteredGoals.length})
            </h2>
            <p className="text-xs text-[#70798B]">
              Track curriculum progress and jump into specific roadmaps.
            </p>
          </div>

          {/* Goal Filter tabs */}
          <div className="flex items-center gap-1 bg-[#151821] border border-[#282E3B] p-1 rounded-xl text-xs font-semibold">
            {(['ALL', 'ACTIVE', 'COMPLETED'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveFilter(tab)}
                className={cn(
                  "px-2.5 py-1 rounded-lg transition-colors",
                  activeFilter === tab
                    ? "bg-[#24203C] text-[#8B7CFF]"
                    : "text-[#70798B] hover:text-[#F4F5F8]"
                )}
              >
                {tab === 'ALL' ? 'All' : tab === 'ACTIVE' ? 'In Progress' : 'Completed'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredGoals.map((goal) => {
            const progress = goal.progress ?? 0;
            const GoalIcon = getDomainIcon(goal.domain);
            const daysRemaining = goal.targetDate 
              ? Math.max(0, Math.ceil((new Date(goal.targetDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
              : null;

            return (
              <div
                key={goal.id}
                onClick={() => navigate(`/goals/${goal.id}`)}
                className="cursor-pointer rounded-2xl border border-[#282E3B] bg-[#151821] hover:border-[#8B7CFF]/40 hover:bg-[#1B1F2A]/60 transition-all duration-200 p-5 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-start justify-between gap-2.5 mb-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1B1F2A] border border-[#282E3B] text-[#8B7CFF] group-hover:border-[#8B7CFF]/40 transition-colors">
                        <GoalIcon className="h-4 w-4" />
                      </div>
                      <span className="text-[10px] font-mono text-[#70798B] bg-[#0D0F15] px-1.5 py-0.5 rounded border border-[#202530]">
                        #G-{goal.id}
                      </span>
                    </div>
                    <span className={cn("rounded-full border px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider", getDomainBadge(goal.domain))}>
                      {goal.domain.replace('_', ' ')}
                    </span>
                  </div>

                  <h3 className="font-heading font-semibold text-sm text-[#F4F5F8] mb-1.5 group-hover:text-[#8B7CFF] transition-colors line-clamp-1">
                    {goal.title}
                  </h3>

                  <p className="text-xs text-[#70798B] line-clamp-2 mb-4">
                    {goal.description}
                  </p>

                  {/* Progress Bar */}
                  <div className="mb-4">
                    <div className="flex justify-between text-xs mb-1 font-medium">
                      <span className="text-[#70798B]">Curriculum</span>
                      <span className="text-[#F4F5F8] font-bold">{progress}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#202533]">
                      <div
                        className="h-full bg-[#8B7CFF] transition-all duration-500 rounded-full"
                        style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
                      />
                    </div>
                  </div>

                  {/* Next Action Box */}
                  <div className="rounded-xl border border-[#282E3B] bg-[#0D0F15] p-3 mb-4">
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#70798B] mb-1.5">
                      <span className="text-[#8B7CFF] flex items-center gap-1">
                        <Zap className="h-3 w-3" />
                        Up Next
                      </span>
                      {goal.nextTaskDurationMinutes && (
                        <span>~{goal.nextTaskDurationMinutes}m</span>
                      )}
                    </div>

                    {goal.nextTaskTitle ? (
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-[#F4F5F8] truncate flex-1">
                          {goal.nextTaskTitle}
                        </p>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              startFocusSession(goal.nextTaskId!, navigate);
                            }}
                            className="p-1 text-[#8B7CFF] hover:bg-[#8B7CFF]/20 rounded-md transition-all"
                            title="Start focus timer for this task"
                          >
                            <Play className="h-3.5 w-3.5 fill-current" />
                          </button>
                          <button
                            type="button"
                            disabled={completingTaskId === goal.nextTaskId}
                            onClick={(e) => handleQuickCompleteTask(e, goal.nextTaskId!)}
                            className="shrink-0 flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded-md bg-[#34D399]/10 text-[#34D399] border border-[#34D399]/20 hover:bg-[#34D399]/20 transition-all"
                            title="Mark task done"
                          >
                            {completingTaskId === goal.nextTaskId ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Check className="h-3 w-3 stroke-[2.5]" />
                            )}
                            Done
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-[#70798B] flex items-center gap-1">
                        <Sparkles className="h-3 w-3 text-[#34D399]" />
                        All tasks completed
                      </p>
                    )}
                  </div>
                </div>

                {/* Footer Metadata */}
                <div className="flex items-center justify-between text-xs font-medium text-[#70798B] pt-3 border-t border-[#282E3B] mt-auto">
                  <div className="flex items-center gap-2.5">
                    <span>{goal.hoursPerDay}h/day</span>
                    {daysRemaining !== null && (
                      <span>• {daysRemaining}d left</span>
                    )}
                  </div>

                  <span className="flex items-center gap-1 text-xs font-semibold text-[#8B7CFF] group-hover:translate-x-0.5 transition-transform">
                    Roadmap
                    <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </div>
            );
          })}

          {/* Add Goal Card */}
          <div
            onClick={() => navigate("/goals/create")}
            className="cursor-pointer rounded-2xl border border-dashed border-[#282E3B] bg-[#151821]/30 p-5 flex flex-col items-center justify-center text-[#70798B] hover:border-[#8B7CFF]/50 hover:text-[#8B7CFF] hover:bg-[#151821] transition-all min-h-[220px]"
          >
            <PlusCircle className="h-6 w-6 mb-2 opacity-80" />
            <span className="font-semibold text-xs">Add New Goal</span>
            <p className="text-[11px] text-[#70798B] mt-0.5">
              Set up another curriculum
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
