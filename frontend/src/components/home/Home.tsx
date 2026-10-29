import { useEffect, useState } from "react";
import { Button } from "../ui/button";
import { 
  PlusCircle, 
  Zap, 
  Activity, 
  Briefcase, 
  Target, 
  Clock, 
  Calendar, 
  ChevronRight,
  Sparkles,
  CheckCircle2
} from "lucide-react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { fetchUserGoals, GoalResponseDTO } from "@/lib/goals";
import type { RootState } from "@/redux/store";
import { TaskCard } from "../dashboard/TaskCard";
import { ProgressRing } from "../dashboard/ProgressRing";
import { StreakCard } from "../dashboard/StreakCard";
import { RecommendationCard } from "../dashboard/RecommendationCard";
import { TaskResponseDTO, TaskStatus, DEMO_TASKS, updateTaskStatus } from "@/lib/tasks";
import { fetchRoadmapByGoalId } from "@/lib/roadmap";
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

// Domain helpers
const getDomainIcon = (domain?: string) => {
  switch (domain?.toUpperCase()) {
    case "INTERVIEW_PREP": return <Target className="h-5 w-5" />;
    case "LEARN_TECHNOLOGY": return <Zap className="h-5 w-5" />;
    case "CAREER_SWITCH": return <Briefcase className="h-5 w-5" />;
    default: return <Target className="h-5 w-5" />;
  }
};

const getDomainBadge = (domain?: string) => {
  switch (domain?.toUpperCase()) {
    case "INTERVIEW_PREP": return "bg-primary/10 text-primary border-primary/20";
    case "LEARN_TECHNOLOGY": return "bg-success/10 text-success border-success/20";
    case "CAREER_SWITCH": return "bg-accent/10 text-accent border-accent/20";
    default: return "bg-secondary text-foreground border-border";
  }
};

// Mock Data
const MOCK_GOALS = [
  { id: 1, title: "Crack Java Backend Interviews", description: "Master core Java, Spring Boot, and Microservices architecture.", domain: "Interview_Prep", hoursPerDay: 3, status: "ACTIVE", difficultyLevel: "HARD", targetDate: "2026-12-31" },
  { id: 2, title: "Learn React Internals", description: "Deep dive into React fiber, hooks architecture, and performance optimization.", domain: "Learn_Technology", hoursPerDay: 1.5, status: "ACTIVE", difficultyLevel: "MEDIUM", targetDate: "2026-11-15" }
] as any;

export default function Home() {
  const user = useSelector((state: RootState) => state.user);
  const navigate = useNavigate();

  const [realGoals, setRealGoals] = useState<GoalResponseDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [useMockData, setUseMockData] = useState(false);
  const [selectedGoalId, setSelectedGoalId] = useState<number>(1);
  const [tasks, setTasks] = useState<TaskResponseDTO[]>([]);

  useEffect(() => {
    const loadGoals = async () => {
      try {
        const data = await fetchUserGoals();
        setRealGoals(data);
        if (data.length > 0) {
          setSelectedGoalId(data[0].id);
        }
      } catch (err) {
        console.warn("Unable to load goals from backend:", err);
      } finally {
        setLoading(false);
      }
    };

    loadGoals();
  }, []);

  useEffect(() => {
    if (useMockData) {
      setTasks(DEMO_TASKS);
      return;
    }

    if (!selectedGoalId) {
      setTasks([]);
      return;
    }

    const loadGoalTasks = async () => {
      try {
        const roadmap = await fetchRoadmapByGoalId(selectedGoalId);
        if (roadmap && roadmap.units) {
          const allTasks = roadmap.units.flatMap(u => u.tasks || []);
          setTasks(allTasks);
        } else {
          setTasks([]);
        }
      } catch (err) {
        console.warn("Could not fetch tasks for active goal:", err);
        setTasks([]);
      }
    };

    loadGoalTasks();
  }, [selectedGoalId, useMockData]);

  const handleTaskStatusChange = async (taskId: number, newStatus: TaskStatus) => {
    const prevTasks = tasks;
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
    if (!useMockData) {
      try {
        await updateTaskStatus(taskId, newStatus);
      } catch (err) {
        console.error("Failed to update task status in backend:", err);
        setTasks(prevTasks);
      }
    }
  };

  const currentTasks = tasks;
  const completedTasks = currentTasks.filter(t => t.status === 'COMPLETED').length;
  const totalTasks = currentTasks.length;
  const todayProgress = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  if (loading) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-4 bg-background">
        <div className="relative">
          <div className="h-12 w-12 rounded-full border-[3px] border-primary/20 border-t-primary animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Zap className="h-4 w-4 text-primary animate-pulse" />
          </div>
        </div>
        <p className="text-sm text-muted-foreground font-medium">Loading your dashboard…</p>
      </div>
    );
  }

  // Determine active goal to display
  const availableGoals = useMockData ? MOCK_GOALS : realGoals;
  const activeGoal = availableGoals.find((g: any) => g.id === selectedGoalId) || availableGoals[0] || null;

  const displayGoal = activeGoal ? {
    id: activeGoal.id,
    title: activeGoal.title,
    domain: activeGoal.domain,
    progress: useMockData ? (activeGoal.id === 1 ? 72 : 45) : 20,
  } : null;

  if (!displayGoal && !useMockData) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 bg-background animate-fade-in">
        <div className="relative">
          <img src={IMAGES.empty} alt="empty" className="h-[200px] dark:hidden" />
          <img src={IMAGES.empty_dark} alt="empty_dark" className="h-[200px] hidden dark:block" />
        </div>
        <h2 className="mt-8 text-3xl font-heading font-bold tracking-tight">
          No plan yet.
        </h2>
        <p className="mt-3 text-muted-foreground text-center max-w-sm text-lg">
          Tell us what you're trying to achieve and we'll build your starting point.
        </p>
        <Button
          className="mt-8 h-11 px-8 font-semibold bg-primary hover:bg-primary/90 text-primary-foreground transition-all duration-300 rounded-full"
          onClick={() => navigate("/goals/create")}
        >
          <PlusCircle className="h-5 w-5 mr-2" />
          Build My Plan
        </Button>
        <div className="mt-8 flex items-center gap-2">
          <Button variant="outline" onClick={() => setUseMockData(true)} className="text-xs">
            Show Demo Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 lg:p-12 max-w-6xl mx-auto animate-fade-in min-h-full bg-background pb-24">
      {/* Top Bar / Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        {/* Goal Switcher Tabs (when user has multiple goals) */}
        {availableGoals.length > 1 ? (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none flex-1">
            <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider shrink-0 mr-1">
              Goals:
            </span>
            {availableGoals.map((g: any) => {
              const isSelected = g.id === selectedGoalId;
              return (
                <button
                  key={g.id}
                  onClick={() => setSelectedGoalId(g.id)}
                  className={cn(
                    "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all shrink-0",
                    isSelected
                      ? "bg-primary text-primary-foreground border-primary shadow-sm shadow-primary/25"
                      : "bg-card/70 text-muted-foreground border-border hover:border-primary/40 hover:text-foreground"
                  )}
                >
                  <Target className="h-3.5 w-3.5" />
                  <span className="truncate max-w-[160px]">{g.title}</span>
                </button>
              );
            })}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/goals/create')}
              className="h-7 px-2.5 rounded-full text-xs text-muted-foreground hover:text-foreground gap-1 border border-dashed border-border hover:border-primary/50 shrink-0"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              <span>New</span>
            </Button>
          </div>
        ) : (
          <div />
        )}

        <div className="flex items-center gap-3 bg-card border border-border rounded-full px-4 py-2 shadow-sm shrink-0 self-end sm:self-auto">
          <Activity className="h-4 w-4 text-muted-foreground" />
          <span className="text-xs font-semibold">Use Mock Data</span>
          <button
             onClick={() => setUseMockData(!useMockData)}
             className={`w-10 h-5 rounded-full transition-colors ${useMockData ? 'bg-primary' : 'bg-muted-foreground/30'} relative`}
          >
            <div className={`w-4 h-4 rounded-full bg-white absolute top-0.5 transition-transform ${useMockData ? 'translate-x-5' : 'translate-x-1'}`} />
          </button>
        </div>
      </div>

      {/* Hero Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12">
        <div className="space-y-3">
          <p className="text-sm font-semibold text-muted-foreground tracking-widest uppercase">
            {getGreeting()}, {user.name || 'there'}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-4xl md:text-5xl font-heading font-bold tracking-tight leading-tight">
              {displayGoal?.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {displayGoal?.domain && (
              <span className={cn("text-xs font-semibold px-2.5 py-0.5 rounded-full border", getDomainBadge(displayGoal.domain))}>
                {displayGoal.domain.replace('_', ' ')}
              </span>
            )}
            {activeGoal?.difficultyLevel && (
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-secondary border border-border text-muted-foreground">
                {activeGoal.difficultyLevel}
              </span>
            )}
            {activeGoal?.hoursPerDay && (
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-secondary border border-border text-muted-foreground flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {activeGoal.hoursPerDay}h/day
              </span>
            )}
          </div>

          {/* Explicit CTA button to view curriculum roadmap */}
          {displayGoal && (
            <div className="pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(`/goals/${displayGoal.id}`)}
                className="gap-2 rounded-full border-primary/30 text-primary hover:bg-primary/10 font-semibold"
              >
                <Sparkles className="h-4 w-4" />
                View Full Curriculum & Roadmap
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
        <div className="shrink-0">
          <div className="flex items-center gap-4 bg-card border border-border p-4 rounded-2xl shadow-sm">
            <ProgressRing progress={displayGoal?.progress || 0} size={80} strokeWidth={6} />
            <div>
              <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-1">Overall</p>
              <p className="font-heading font-semibold text-foreground text-lg">Progress</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Main Content - Left Column (2/3) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Today's Tasks */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-2xl font-heading font-bold">Today</h2>
                <p className="text-xs text-muted-foreground mt-0.5">Tasks scheduled for your active goal</p>
              </div>
              <span className="text-sm font-semibold text-muted-foreground bg-secondary px-3 py-1 rounded-md">
                {completedTasks} / {totalTasks} Completed
              </span>
            </div>
            
            {/* Daily Progress Bar */}
            <div className="h-2 w-full bg-secondary rounded-full mb-6 overflow-hidden">
              <div 
                className="h-full bg-primary transition-all duration-1000 ease-out rounded-full" 
                style={{ width: `${todayProgress}%` }}
              />
            </div>

            <div className="flex flex-col gap-3">
              {currentTasks.length > 0 ? (
                currentTasks.map((task) => (
                  <TaskCard 
                    key={task.id} 
                    task={task} 
                    onStatusChange={handleTaskStatusChange}
                  />
                ))
              ) : (
                <div className="text-center p-8 border border-dashed rounded-xl border-border">
                  <p className="text-muted-foreground mb-4">No tasks planned for today.</p>
                  <Button variant="outline" size="sm">Add Task</Button>
                </div>
              )}
            </div>
          </section>

        </div>

        {/* Sidebar Content - Right Column (1/3) */}
        <div className="space-y-8">
          
          <section>
            <StreakCard 
              streakDays={useMockData ? 6 : 0} 
              weeklyProgress={useMockData ? 78 : 0} 
              backlogHours={useMockData ? 1.2 : 0} 
            />
          </section>

          <section>
            <RecommendationCard
              title="Focus Area"
              description="You've been strongest at System Design. Spend an extra 30 mins on Dynamic Programming to balance your progress."
              actionText="Adjust Plan"
              onAction={() => console.log('Adjust plan clicked')}
            />
          </section>
          
        </div>
      </div>

      {/* All Goals Section */}
      <div className="mt-16 pt-12 border-t border-border">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-heading font-bold">Your Goals</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Click a card to select active goal. Click "Roadmap" to view curriculum.
            </p>
          </div>
          <Button onClick={() => navigate("/goals/create")} variant="default" className="gap-2">
            <PlusCircle className="h-4 w-4" />
            Create New Goal
          </Button>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {(useMockData ? MOCK_GOALS : realGoals).map((goal: any) => {
            const isSelected = activeGoal?.id === goal.id;
            return (
              <div
                key={goal.id}
                onClick={() => setSelectedGoalId(goal.id)}
                className={`cursor-pointer rounded-2xl border p-5 transition-all duration-300 flex flex-col h-full group ${
                  isSelected 
                    ? "border-primary bg-card shadow-lg shadow-primary/10 ring-2 ring-primary/20" 
                    : "border-border bg-card hover:border-primary/40 hover:shadow-md"
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                      {getDomainIcon(goal.domain)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-heading font-semibold text-base leading-tight text-foreground line-clamp-2">
                        {goal.title}
                      </h3>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider ${getDomainBadge(goal.domain)}`}>
                          {goal.domain}
                        </span>
                      </div>
                    </div>
                  </div>
                  {isSelected && (
                    <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0">
                      <CheckCircle2 className="h-3 w-3" />
                      Active
                    </span>
                  )}
                </div>
                
                <p className="text-xs text-muted-foreground line-clamp-2 mb-4 flex-1">
                  {goal.description}
                </p>

                <div className="flex items-center justify-between text-xs font-medium text-muted-foreground pt-4 border-t border-border">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      {goal.hoursPerDay}h/day
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(goal.targetDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/goals/${goal.id}`);
                    }}
                    className="text-xs font-semibold text-primary hover:underline flex items-center gap-0.5 ml-auto"
                  >
                    Roadmap
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}

          {/* Add Goal Card */}
          <div 
            onClick={() => navigate("/goals/create")}
            className="cursor-pointer rounded-2xl border-2 border-dashed border-border bg-transparent p-6 flex flex-col items-center justify-center text-muted-foreground hover:border-primary hover:text-primary hover:bg-primary/5 transition-all duration-300 min-h-[180px]"
          >
            <PlusCircle className="h-8 w-8 mb-3 opacity-80" />
            <span className="font-semibold text-sm">Create New Goal</span>
          </div>
        </div>
      </div>
    </div>
  );
}
