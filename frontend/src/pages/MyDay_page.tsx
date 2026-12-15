import { useEffect, useState, useMemo, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  CheckSquare, 
  Check, 
  Clock, 
  ArrowRight, 
  Loader2, 
  CheckCircle2, 
  Zap, 
  ExternalLink, 
  Flame, 
  Calendar,
  Play,
  Pause,
  RotateCcw,
  Trophy,
  BarChart3,
  CalendarDays
} from 'lucide-react';
import { toast } from 'sonner';
import AppLayout from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { fetchUserGoals, GoalResponseDTO, invalidateGoalsCache } from '@/lib/goals';
import { 
  updateTaskStatus, 
  TaskStatus, 
  fetchStreak, 
  fetchMyDayTasks, 
  MyDayTaskResponseDTO,
  isPendingActionableTask
} from '@/lib/tasks';

type TaskWithGoal = MyDayTaskResponseDTO;

interface SavedTimer {
  taskId: number;
  elapsedSeconds: number;
  isRunning: boolean;
  lastTimestamp: number;
}

const TIMER_STORAGE_KEY = 'noexcuse_focus_timer';

export function MyDay_page() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [goals, setGoals] = useState<GoalResponseDTO[]>([]);
  const [allTasks, setAllTasks] = useState<TaskWithGoal[]>([]);
  const [loading, setLoading] = useState(true);
  const [streakDays, setStreakDays] = useState(0);
  const [updatingTaskId, setUpdatingTaskId] = useState<number | null>(null);
  const [recallAskTaskId, setRecallAskTaskId] = useState<number | null>(null);

  // Focus Timer States
  const [activeTimerTaskId, setActiveTimerTaskId] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const timerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Restore Timer from localStorage or URL parameter
  useEffect(() => {
    try {
      const urlTaskIdStr = searchParams.get('focusTask');
      const urlTaskId = urlTaskIdStr ? Number(urlTaskIdStr) : null;

      const saved = localStorage.getItem(TIMER_STORAGE_KEY);
      if (saved) {
        const parsed: SavedTimer = JSON.parse(saved);
        if (parsed && typeof parsed.elapsedSeconds === 'number') {
          const targetTaskId = urlTaskId || parsed.taskId;
          setActiveTimerTaskId(targetTaskId);

          if (targetTaskId === parsed.taskId) {
            let currentElapsed = parsed.elapsedSeconds;
            if (parsed.isRunning && parsed.lastTimestamp) {
              const deltaSeconds = Math.max(0, Math.floor((Date.now() - parsed.lastTimestamp) / 1000));
              currentElapsed += deltaSeconds;
            }
            setElapsedSeconds(currentElapsed);
            setIsTimerRunning(parsed.isRunning);
          } else {
            // New task initiated via URL
            setElapsedSeconds(0);
            setIsTimerRunning(true);
          }
          return;
        }
      }

      if (urlTaskId) {
        setActiveTimerTaskId(urlTaskId);
        setElapsedSeconds(0);
        setIsTimerRunning(true);
      }
    } catch (e) {
      console.warn('Failed to parse focus timer state:', e);
    }
  }, [searchParams]);

  // Timer Tick & Sync
  useEffect(() => {
    if (isTimerRunning) {
      timerIntervalRef.current = setInterval(() => {
        setElapsedSeconds((prev) => {
          const next = prev + 1;
          if (activeTimerTaskId) {
            localStorage.setItem(
              TIMER_STORAGE_KEY,
              JSON.stringify({
                taskId: activeTimerTaskId,
                elapsedSeconds: next,
                isRunning: true,
                lastTimestamp: Date.now(),
              })
            );
          }
          return next;
        });
      }, 1000);
    } else {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
      if (activeTimerTaskId) {
        localStorage.setItem(
          TIMER_STORAGE_KEY,
          JSON.stringify({
            taskId: activeTimerTaskId,
            elapsedSeconds,
            isRunning: false,
            lastTimestamp: Date.now(),
          })
        );
      }
    }

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, [isTimerRunning, activeTimerTaskId, elapsedSeconds]);

  // Load all goals and daily prioritized tasks in one shot
  useEffect(() => {
    let isMounted = true;
    const loadData = async () => {
      setLoading(true);
      try {
        const [userGoals, dailyTasks, streakData] = await Promise.all([
          fetchUserGoals(),
          fetchMyDayTasks(1, 30).catch(() => []),
          fetchStreak().catch(() => ({ streakDays: 0 })),
        ]);

        if (!isMounted) return;
        setGoals(userGoals);
        setStreakDays(streakData.streakDays);
        setAllTasks(dailyTasks);
      } catch (err) {
        console.error('Failed to load My Day data:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleToggleTask = async (taskId: number, currentStatus: TaskStatus, recallPassed?: boolean) => {
    const nextStatus: TaskStatus = currentStatus === 'COMPLETED' ? 'TODO' : 'COMPLETED';
    const toggled = allTasks.find((t) => t.id === taskId);
    if (nextStatus === 'COMPLETED' && toggled?.type === 'REVIEW' && recallPassed === undefined) {
      setRecallAskTaskId(taskId);
      return;
    }
    setRecallAskTaskId(null);
    setUpdatingTaskId(taskId);

    // If completing the task currently being timed, record actual duration
    let actualMinutes: number | undefined = undefined;
    if (nextStatus === 'COMPLETED' && activeTimerTaskId === taskId) {
      if (elapsedSeconds > 0) {
        actualMinutes = Math.max(1, Math.round(elapsedSeconds / 60));
      }
      setIsTimerRunning(false);
      setElapsedSeconds(0);
      setActiveTimerTaskId(null);
      localStorage.removeItem(TIMER_STORAGE_KEY);
    }

    // Optimistic update
    setAllTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: nextStatus } : t))
    );

    try {
      await updateTaskStatus(taskId, nextStatus, actualMinutes, recallPassed);
      invalidateGoalsCache();
      if (nextStatus === 'COMPLETED') {
        const loggedText = actualMinutes ? ` (${actualMinutes}m focus logged)` : '';
        toast.success(`Task completed!${loggedText} Next action loaded.`);
      } else {
        toast.info("Task moved back to pending.");
      }
    } catch (err) {
      console.error('Error toggling task:', err);
      toast.error("Failed to update task status");
      // Rollback
      setAllTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, status: currentStatus } : t))
      );
    } finally {
      setUpdatingTaskId(null);
    }
  };

  // Group tasks
  const { upNextTask, pendingTasks, completedTasks, dailyTargetHours, estimatedTotalHours } = useMemo(() => {
    const pending = allTasks.filter((t) => isPendingActionableTask(t.status));
    const done = allTasks.filter((t) => t.status === 'COMPLETED');
    
    // If activeTimerTaskId matches a pending task, prioritize that as upNext
    let upNext = pending.length > 0 ? pending[0] : null;
    if (activeTimerTaskId) {
      const activeMatch = pending.find((t) => t.id === activeTimerTaskId);
      if (activeMatch) {
        upNext = activeMatch;
      }
    }
    const remainingPending = upNext ? pending.filter((t) => t.id !== upNext.id) : pending;

    const totalHoursPlanned = goals.reduce((acc, g) => acc + (g.hoursPerDay || 1), 0);
    const totalMinutes = allTasks.reduce((acc, t) => acc + (t.estimatedDurationMinutes || 0), 0);

    return {
      upNextTask: upNext,
      pendingTasks: remainingPending,
      completedTasks: done,
      dailyTargetHours: totalHoursPlanned,
      estimatedTotalHours: (totalMinutes / 60).toFixed(1),
    };
  }, [allTasks, goals, activeTimerTaskId]);

  const totalCount = allTasks.length;
  const completedCount = completedTasks.length;
  const completionPercentage = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  // Timer Handlers
  const handleStartTimer = (taskId: number) => {
    if (activeTimerTaskId !== taskId) {
      setActiveTimerTaskId(taskId);
      setElapsedSeconds(0);
    }
    setIsTimerRunning(true);
    toast.info("Focus session started. Timer active.");
  };

  const handlePauseTimer = () => {
    setIsTimerRunning(false);
    toast.info("Timer paused.");
  };

  const handleResetTimer = () => {
    setIsTimerRunning(false);
    setElapsedSeconds(0);
    localStorage.removeItem(TIMER_STORAGE_KEY);
    toast.info("Timer reset.");
  };

  // Format Elapsed Time MM:SS or HH:MM:SS
  const formatTimerDisplay = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) {
      return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <AppLayout>
      <div className="p-4 sm:p-8 lg:p-12 max-w-5xl mx-auto space-y-8 pb-20">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#282E3B] pb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold text-[#8B7CFF] uppercase tracking-wider flex items-center gap-1.5">
                <CheckSquare className="h-3.5 w-3.5" />
                Daily Execution Workspace
              </span>
              <span className="text-xs text-[#70798B]">•</span>
              <span className="text-xs text-[#969DAD] font-medium flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {formattedDate}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-[#F4F5F8]">
              My Day
            </h1>
            <p className="text-xs sm:text-sm text-[#969DAD] mt-0.5">
              Eliminate distractions. Execute your daily sequence one task at a time.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#FBBF24]/30 bg-[#FBBF24]/10 text-xs font-semibold text-[#FBBF24]">
              <Flame className="h-4 w-4" />
              <span>{streakDays} Day Streak</span>
            </div>
          </div>
        </div>

        {/* Daily Stats Overview Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-[#151821] border border-[#282E3B] rounded-xl p-4">
            <span className="text-[11px] font-semibold text-[#969DAD] uppercase tracking-wider block">
              Daily Target
            </span>
            <div className="text-xl sm:text-2xl font-bold text-[#F4F5F8] mt-1 font-mono">
              {dailyTargetHours} <span className="text-xs font-normal text-[#969DAD]">hrs/day</span>
            </div>
            <span className="text-[10px] text-[#70798B] mt-0.5 block">
              ~{estimatedTotalHours}h total workload
            </span>
          </div>

          <div className="bg-[#151821] border border-[#282E3B] rounded-xl p-4">
            <span className="text-[11px] font-semibold text-[#969DAD] uppercase tracking-wider block">
              Tasks Done
            </span>
            <div className="text-xl sm:text-2xl font-bold text-[#34D399] mt-1 font-mono">
              {completedCount} <span className="text-xs font-normal text-[#969DAD]">/ {totalCount}</span>
            </div>
            <span className="text-[10px] text-[#70798B] mt-0.5 block">
              {pendingTasks.length + (upNextTask ? 1 : 0)} remaining
            </span>
          </div>

          <div className="bg-[#151821] border border-[#282E3B] rounded-xl p-4">
            <span className="text-[11px] font-semibold text-[#969DAD] uppercase tracking-wider block">
              Execution Rate
            </span>
            <div className="text-xl sm:text-2xl font-bold text-[#8B7CFF] mt-1 font-mono">
              {completionPercentage}%
            </div>
            <span className="text-[10px] text-[#70798B] mt-0.5 block">
              Completed today
            </span>
          </div>

          <div className="bg-[#151821] border border-[#282E3B] rounded-xl p-4">
            <span className="text-[11px] font-semibold text-[#969DAD] uppercase tracking-wider block">
              Active Goals
            </span>
            <div className="text-xl sm:text-2xl font-bold text-[#F4F5F8] mt-1 font-mono">
              {goals.length}
            </div>
            <span className="text-[10px] text-[#70798B] mt-0.5 block">
              In progress
            </span>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center p-16 bg-[#151821] border border-[#282E3B] rounded-2xl">
            <Loader2 className="h-8 w-8 text-[#8B7CFF] animate-spin mb-2" />
          </div>
        ) : allTasks.length === 0 ? (
          <div className="bg-[#151821] border border-dashed border-[#282E3B] rounded-2xl p-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#24203C] text-[#8B7CFF] mb-4">
              <Zap className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-semibold text-[#F4F5F8] mb-1">
              No tasks scheduled for today
            </h3>
            <p className="text-xs text-[#969DAD] max-w-sm mx-auto mb-6">
              Create a goal and initialize a roadmap to build your daily execution schedule.
            </p>
            <Button
              onClick={() => navigate('/goals/create')}
              className="bg-[#8B7CFF] hover:bg-[#9B8EFF] text-[#090B10] font-semibold text-xs px-5 h-9 rounded-lg"
            >
              Create Goal
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Button>
          </div>
        ) : pendingTasks.length === 0 && !upNextTask && completedTasks.length > 0 ? (
          /* END-OF-DAY STATE: ALL TASKS COMPLETED */
          <div className="space-y-6 animate-fade-in">
            <div className="bg-gradient-to-br from-[#151821] via-[#1B1F2A] to-[#151821] border border-[#34D399]/30 rounded-2xl p-8 sm:p-10 text-center relative overflow-hidden shadow-lg">
              <div className="absolute top-0 right-0 w-72 h-72 bg-[#34D399]/5 rounded-full blur-3xl pointer-events-none" />

              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#34D399]/15 border border-[#34D399]/30 text-[#34D399] mb-4 shadow-sm">
                <Trophy className="h-8 w-8" />
              </div>

              <span className="text-[11px] font-bold uppercase tracking-wider text-[#34D399] bg-[#34D399]/10 border border-[#34D399]/30 px-3 py-1 rounded-full">
                Daily Goal Achieved
              </span>

              <h2 className="text-2xl sm:text-3xl font-semibold text-[#F4F5F8] mt-3 mb-2">
                You're all caught up for today!
              </h2>

              <p className="text-xs sm:text-sm text-[#969DAD] max-w-md mx-auto mb-6">
                All scheduled tasks completed. You protected your {streakDays}-day streak and moved closer to your milestones.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <Button
                  onClick={() => navigate('/analytics')}
                  variant="outline"
                  className="h-10 px-5 rounded-xl border-[#282E3B] bg-[#0D0F15] text-[#F4F5F8] hover:bg-[#1B1F2A] text-xs font-semibold gap-1.5"
                >
                  <BarChart3 className="h-3.5 w-3.5 text-[#8B7CFF]" />
                  Review Momentum in Analytics
                </Button>

                <Button
                  onClick={() => navigate('/weekly-review')}
                  className="h-10 px-5 rounded-xl bg-[#8B7CFF] hover:bg-[#9B8EFF] text-[#090B10] text-xs font-semibold gap-1.5 shadow-md shadow-[#8B7CFF]/20"
                >
                  <CalendarDays className="h-3.5 w-3.5" />
                  Weekly Reflection
                </Button>
              </div>
            </div>

            {/* List of completed tasks */}
            <div className="bg-[#151821] border border-[#282E3B] rounded-2xl p-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#969DAD] mb-3 flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#34D399]" />
                Completed Today ({completedTasks.length})
              </h3>
              <div className="space-y-2">
                {completedTasks.map((task) => (
                  <div
                    key={task.id}
                    className="bg-[#0D0F15] border border-[#202530] rounded-xl p-3 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <Check className="h-4 w-4 text-[#34D399] shrink-0" />
                      <span className="text-[#969DAD] line-through">{task.title}</span>
                    </div>
                    <span className="text-[11px] text-[#70798B]">{task.goalTitle}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {recallAskTaskId !== null && (() => {
              const askTask = allTasks.find((t) => t.id === recallAskTaskId);
              return askTask && (
                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#8B7CFF]/30 bg-[#24203C]/25 p-3">
                  <span className="text-xs text-[#F4F5F8]">Recall drill: solved without hints? <span className="text-[#969DAD]">{askTask.title}</span></span>
                  <button
                    type="button"
                    onClick={() => handleToggleTask(askTask.id, askTask.status, true)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold bg-[#34D399]/15 text-[#34D399] border border-[#34D399]/30 hover:bg-[#34D399] hover:text-[#090B10] transition-colors"
                  >
                    Solved clean
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleTask(askTask.id, askTask.status, false)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold bg-[#24203C]/70 text-[#8B7CFF] border border-[#8B7CFF]/30 hover:bg-[#8B7CFF] hover:text-[#090B10] transition-colors"
                  >
                    Needed help
                  </button>
                  <button
                    type="button"
                    onClick={() => setRecallAskTaskId(null)}
                    className="px-2 py-1 rounded-lg text-[11px] font-semibold text-[#969DAD] hover:text-[#F4F5F8] transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              );
            })()}
            {/* FOCUS MODE: UP NEXT WITH INTEGRATED TIMER */}
            {upNextTask && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#8B7CFF] animate-pulse" />
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[#8B7CFF]">
                      Focus Mode — Current Action
                    </h2>
                  </div>

                  {/* Focus Timer Status Pill */}
                  <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-[#0D0F15] border border-[#282E3B] text-xs font-mono">
                    <span className={`h-2 w-2 rounded-full ${isTimerRunning ? 'bg-[#34D399] animate-ping' : 'bg-[#70798B]'}`} />
                    <span className="text-[#F4F5F8] font-bold">{formatTimerDisplay(elapsedSeconds)}</span>
                    <span className="text-[10px] text-[#70798B] uppercase font-sans">Focus Time</span>
                  </div>
                </div>

                <div className="bg-[#24203C]/30 border border-[#8B7CFF] rounded-2xl p-5 sm:p-6 shadow-[0_0_20px_rgba(139,124,255,0.08)]">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="space-y-2.5 max-w-2xl">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#8B7CFF] bg-[#24203C] px-2.5 py-0.5 rounded-full border border-[#8B7CFF]/40">
                          {upNextTask.goalTitle}
                        </span>
                        <span className="text-xs text-[#969DAD] flex items-center gap-1 font-medium">
                          <Clock className="h-3.5 w-3.5 text-[#70798B]" />
                          Target: {upNextTask.estimatedDurationMinutes || 30} mins
                        </span>
                        <span className="text-[10px] text-[#70798B] uppercase font-semibold border border-[#282E3B] px-2 py-0.5 rounded">
                          {upNextTask.type?.replace('_', ' ') || 'TASK'}
                        </span>
                      </div>

                      <h3 className="text-lg sm:text-xl font-semibold text-[#F4F5F8]">
                        {upNextTask.title}
                      </h3>

                      {upNextTask.description && (
                        <p className="text-xs sm:text-sm text-[#969DAD] leading-relaxed">
                          {upNextTask.description}
                        </p>
                      )}
                    </div>

                    {/* Timer Controls & Actions */}
                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      {/* Timer Toggle Button */}
                      {!isTimerRunning ? (
                        <Button
                          onClick={() => handleStartTimer(upNextTask.id)}
                          size="sm"
                          className="h-10 px-4 rounded-xl bg-[#8B7CFF] hover:bg-[#9B8EFF] text-[#090B10] font-semibold text-xs gap-1.5 transition-all shadow-md shadow-[#8B7CFF]/15"
                        >
                          <Play className="h-3.5 w-3.5 fill-current" />
                          {elapsedSeconds > 0 ? 'Resume Timer' : 'Start Timer'}
                        </Button>
                      ) : (
                        <Button
                          onClick={handlePauseTimer}
                          size="sm"
                          variant="outline"
                          className="h-10 px-4 rounded-xl border-[#FBBF24]/40 bg-[#FBBF24]/10 text-[#FBBF24] hover:bg-[#FBBF24]/20 font-semibold text-xs gap-1.5"
                        >
                          <Pause className="h-3.5 w-3.5 fill-current" />
                          Pause Timer
                        </Button>
                      )}

                      {elapsedSeconds > 0 && (
                        <button
                          type="button"
                          onClick={handleResetTimer}
                          className="p-2.5 rounded-xl border border-[#282E3B] text-[#70798B] hover:text-[#F4F5F8] hover:bg-[#151821] transition-colors"
                          title="Reset Timer"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                        </button>
                      )}

                      {upNextTask.externalUrl && (
                        <a
                          href={upNextTask.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2.5 rounded-xl border border-[#282E3B] text-[#969DAD] hover:text-[#8B7CFF] hover:border-[#8B7CFF]/40 transition-colors"
                          title="Open Resource Material"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      )}

                      <Button
                        onClick={() => handleToggleTask(upNextTask.id, upNextTask.status)}
                        disabled={updatingTaskId === upNextTask.id}
                        className="h-10 px-4 rounded-xl bg-[#34D399] hover:bg-[#34D399]/90 text-[#090B10] font-semibold text-xs gap-1.5 transition-all shadow-md shadow-[#34D399]/15"
                      >
                        {updatingTaskId === upNextTask.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <>
                            <Check className="h-4 w-4 stroke-[3]" />
                            Mark Complete
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* REMAINING PENDING TASKS */}
            {pendingTasks.length > 0 && (
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#969DAD] mb-3">
                  Upcoming Queue ({pendingTasks.length})
                </h2>

                <div className="space-y-2.5">
                  {pendingTasks.map((task) => (
                    <div
                      key={task.id}
                      className="bg-[#151821] border border-[#282E3B] hover:border-[#8B7CFF]/40 rounded-xl p-3.5 sm:p-4 flex items-center justify-between gap-3 transition-all"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => handleToggleTask(task.id, task.status)}
                          className="h-5 w-5 rounded-md border border-[#282E3B] hover:border-[#34D399] hover:bg-[#34D399]/10 flex items-center justify-center text-transparent hover:text-[#34D399] transition-all shrink-0"
                          title="Mark task done"
                        >
                          <Check className="h-3.5 w-3.5 stroke-[3]" />
                        </button>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="text-[10px] font-semibold text-[#8B7CFF] bg-[#24203C] px-2 py-0.5 rounded-full">
                              {task.goalTitle}
                            </span>
                            <span className="text-[11px] text-[#969DAD] flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {task.estimatedDurationMinutes || 30}m
                            </span>
                          </div>
                          <div className="text-sm font-medium text-[#F4F5F8] truncate">
                            {task.title}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleStartTimer(task.id)}
                          className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-[#24203C] hover:bg-[#8B7CFF] text-[#8B7CFF] hover:text-[#090B10] transition-all flex items-center gap-1"
                          title="Start focus timer for this task"
                        >
                          <Play className="h-3 w-3 fill-current" />
                          <span className="hidden sm:inline text-[11px]">Focus</span>
                        </button>

                        {task.externalUrl && (
                          <a
                            href={task.externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 text-[#969DAD] hover:text-[#8B7CFF] transition-colors rounded-lg hover:bg-[#1B1F2A]"
                            title="Open Link"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* COMPLETED TASKS ACCORDION */}
            {completedTasks.length > 0 && (
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#70798B] mb-3 flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#34D399]" />
                  Completed ({completedTasks.length})
                </h2>

                <div className="space-y-2 opacity-80">
                  {completedTasks.map((task) => (
                    <div
                      key={task.id}
                      className="bg-[#151821]/50 border border-[#202530] rounded-xl p-3 sm:p-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => handleToggleTask(task.id, task.status)}
                          className="h-5 w-5 rounded-md bg-[#34D399] border border-[#34D399] flex items-center justify-center text-[#090B10] shrink-0"
                          title="Mark task incomplete"
                        >
                          <Check className="h-3.5 w-3.5 stroke-[3]" />
                        </button>

                        <div className="min-w-0 flex-1">
                          <span className="text-xs text-[#969DAD] line-through">
                            {task.title}
                          </span>
                        </div>
                      </div>

                      <span className="text-[11px] text-[#70798B] shrink-0">
                        {task.goalTitle}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}

export default MyDay_page;
