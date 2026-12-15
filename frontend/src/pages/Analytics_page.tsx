import { useEffect, useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  BarChart3, 
  Flame, 
  CheckCircle2, 
  Clock, 
  Target, 
  TrendingUp, 
  Loader2, 
  ArrowRight,
  Zap,
  Briefcase,
  AlertCircle,
  Lightbulb,
  Sparkles,
  Calendar,
  Activity,
  Gauge
} from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { fetchUserGoals, GoalResponseDTO } from '@/lib/goals';
import { fetchStreak, createReviewTask } from '@/lib/tasks';
import { fetchActivityHistory, fetchExecutionVelocity, fetchTopicMastery, ActivityHistoryDTO, TopicMasteryDTO } from '@/lib/activity';

const DOMAIN_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  INTERVIEW_PREP: Target,
  LEARN_TECHNOLOGY: Zap,
  CAREER_SWITCH: Briefcase,
};

const HEALTH_COLORS: Record<TopicMasteryDTO['health'], string> = {
  STRONG: '#34D399',
  ACTIVE: '#8B7CFF',
  STALE: '#F59E0B',
  WEAK: '#EF4444',
  NOT_STARTED: '#969DAD',
};

const formatLocalDate = (d: Date): string => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export function Analytics_page() {
  const navigate = useNavigate();
  const [goals, setGoals] = useState<GoalResponseDTO[]>([]);
  const [streakDays, setStreakDays] = useState(0);
  const [activityHistory, setActivityHistory] = useState<ActivityHistoryDTO[]>([]);
  const [velocityMultiplier, setVelocityMultiplier] = useState<number>(1.0);
  const [topics, setTopics] = useState<TopicMasteryDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewingUnitId, setReviewingUnitId] = useState<number | null>(null);
  const [queuedReview, setQueuedReview] = useState<{ unitId: number; title: string } | null>(null);
  const [hoveredDay, setHoveredDay] = useState<{ label: string; tasks: number; minutes: number } | null>(null);

  const loadAnalytics = useCallback(async (isInitial = false) => {
    if (isInitial) setLoading(true);
    try {
      const [userGoals, streakData, activityData, velocity, topicData] = await Promise.all([
        fetchUserGoals(),
        fetchStreak().catch(() => ({ streakDays: 0 })),
        fetchActivityHistory(30).catch(() => []),
        fetchExecutionVelocity().catch(() => 1.0),
        fetchTopicMastery().catch(() => []),
      ]);
      setGoals(userGoals);
      setStreakDays(streakData.streakDays);
      setActivityHistory(activityData);
      setVelocityMultiplier(velocity);
      setTopics(topicData);
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      if (isInitial) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics(true);

    const handleUpdate = () => loadAnalytics(false);
    window.addEventListener('goals-updated', handleUpdate);
    window.addEventListener('tasks-updated', handleUpdate);
    return () => {
      window.removeEventListener('goals-updated', handleUpdate);
      window.removeEventListener('tasks-updated', handleUpdate);
    };
  }, [loadAnalytics]);

  const totalGoals = goals.length;
  const completedGoals = goals.filter((g) => (g.progress || 0) === 100).length;
  const activeGoals = goals.filter((g) => (g.progress || 0) < 100);
  const avgProgress = totalGoals === 0 ? 0 : Math.round(goals.reduce((acc, g) => acc + (g.progress || 0), 0) / totalGoals);
  const totalDailyHours = goals.reduce((acc, g) => acc + (g.hoursPerDay || 1), 0);

  const slowGoals = goals.filter((g) => (g.progress || 0) === 0);
  const highMomentumGoals = goals.filter((g) => (g.progress || 0) >= 50 && (g.progress || 0) < 100);

  // Generate continuous 30-day timeline (past 29 days up to today)
  const past30Days = useMemo(() => {
    const activityMap = new Map<string, ActivityHistoryDTO>();
    activityHistory.forEach((item) => {
      activityMap.set(item.date, item);
    });

    const days: { dateStr: string; label: string; tasks: number; minutes: number }[] = [];
    const now = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = formatLocalDate(d);
      const entry = activityMap.get(dateStr);
      days.push({
        dateStr,
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        tasks: entry ? Number(entry.tasksCompleted) : 0,
        minutes: entry ? Number(entry.totalMinutes) : 0,
      });
    }
    return days;
  }, [activityHistory]);

  const totalMonthTasks = past30Days.reduce((acc, d) => acc + d.tasks, 0);
  const totalMonthMinutes = past30Days.reduce((acc, d) => acc + d.minutes, 0);
  const activeDaysCount = past30Days.filter((d) => d.tasks > 0).length;

  return (
    <AppLayout>
      <div className="p-4 sm:p-8 lg:p-12 max-w-5xl mx-auto space-y-8 pb-20">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#282E3B] pb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold text-[#8B7CFF] uppercase tracking-wider flex items-center gap-1.5">
                <BarChart3 className="h-3.5 w-3.5" />
                Execution Metrics
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-[#F4F5F8]">
              Analytics & Momentum
            </h1>
            <p className="text-xs sm:text-sm text-[#969DAD] mt-0.5">
              Actionable insights derived from your real goal pacing, streak consistency, and curriculum velocity.
            </p>
          </div>

          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#24203C]/50 border border-[#8B7CFF]/30">
            <Flame className="h-4 w-4 text-[#FBBF24]" />
            <span className="text-xs font-bold text-[#F4F5F8]">{streakDays} Consecutive Days</span>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center p-16 bg-[#151821] border border-[#282E3B] rounded-2xl">
            <Loader2 className="h-8 w-8 text-[#8B7CFF] animate-spin" />
          </div>
        ) : totalGoals === 0 ? (
          <div className="bg-[#151821] border border-dashed border-[#282E3B] rounded-2xl p-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#24203C] text-[#8B7CFF] mb-4">
              <BarChart3 className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-semibold text-[#F4F5F8] mb-1">
              No execution data yet
            </h3>
            <p className="text-xs text-[#969DAD] max-w-sm mx-auto mb-6">
              Create your first goal to begin logging execution time and progress analytics.
            </p>
            <Button
              onClick={() => navigate('/goals/create')}
              className="bg-[#8B7CFF] hover:bg-[#9B8EFF] text-[#090B10] font-semibold text-xs px-5 h-9 rounded-lg"
            >
              Create Goal
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Button>
          </div>
        ) : (
          <div className="space-y-8">
            {/* KPI Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="bg-[#151821] border border-[#282E3B] rounded-xl p-4">
                <div className="flex items-center justify-between text-[#969DAD] text-xs">
                  <span className="font-semibold uppercase tracking-wider text-[11px]">Consistency</span>
                  <Flame className="h-4 w-4 text-[#FBBF24]" />
                </div>
                <div className="text-2xl font-bold text-[#F4F5F8] mt-2 font-mono">
                  {streakDays} <span className="text-xs font-normal text-[#969DAD]">days</span>
                </div>
                <span className="text-[11px] text-[#34D399] mt-1 block">Active daily habit</span>
              </div>

              <div className="bg-[#151821] border border-[#282E3B] rounded-xl p-4">
                <div className="flex items-center justify-between text-[#969DAD] text-xs">
                  <span className="font-semibold uppercase tracking-wider text-[11px]">Avg Completion</span>
                  <TrendingUp className="h-4 w-4 text-[#8B7CFF]" />
                </div>
                <div className="text-2xl font-bold text-[#8B7CFF] mt-2 font-mono">
                  {avgProgress}%
                </div>
                <span className="text-[11px] text-[#969DAD] mt-1 block">Across {totalGoals} goals</span>
              </div>

              <div className="bg-[#151821] border border-[#282E3B] rounded-xl p-4">
                <div className="flex items-center justify-between text-[#969DAD] text-xs">
                  <span className="font-semibold uppercase tracking-wider text-[11px]">Daily Cadence</span>
                  <Clock className="h-4 w-4 text-[#34D399]" />
                </div>
                <div className="text-2xl font-bold text-[#F4F5F8] mt-2 font-mono">
                  {totalDailyHours} <span className="text-xs font-normal text-[#969DAD]">hrs/day</span>
                </div>
                <span className="text-[11px] text-[#969DAD] mt-1 block">Planned focus effort</span>
              </div>

              <div className="bg-[#151821] border border-[#282E3B] rounded-xl p-4">
                <div className="flex items-center justify-between text-[#969DAD] text-xs">
                  <span className="font-semibold uppercase tracking-wider text-[11px]">Goals Finished</span>
                  <CheckCircle2 className="h-4 w-4 text-[#34D399]" />
                </div>
                <div className="text-2xl font-bold text-[#34D399] mt-2 font-mono">
                  {completedGoals} <span className="text-xs font-normal text-[#969DAD]">/ {totalGoals}</span>
                </div>
                <span className="text-[11px] text-[#969DAD] mt-1 block">{activeGoals.length} currently active</span>
              </div>
            </div>

            {/* Daily Consistency & Activity Heatmap */}
            <div className="bg-[#151821] border border-[#282E3B] rounded-2xl p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold text-[#8B7CFF] uppercase tracking-wider flex items-center gap-1.5">
                      <Activity className="h-3.5 w-3.5" />
                      Activity Ledger
                    </span>
                  </div>
                  <h2 className="text-base font-semibold text-[#F4F5F8]">
                    Daily Consistency & Execution Heatmap
                  </h2>
                  <p className="text-xs text-[#969DAD] mt-0.5">
                    Recorded effort across all tasks and focus sessions over the past 30 days.
                  </p>
                </div>

                <div className="flex items-center gap-2.5 self-start sm:self-auto">
                  <div className="px-3 py-1.5 rounded-lg bg-[#0D0F15] border border-[#202530] text-[11px] text-[#969DAD]">
                    <span className="font-bold text-[#F4F5F8] font-mono">{activeDaysCount}</span> / 30 active days
                  </div>
                  <div className="px-3 py-1.5 rounded-lg bg-[#0D0F15] border border-[#202530] text-[11px] text-[#969DAD]">
                    <span className="font-bold text-[#8B7CFF] font-mono">{totalMonthTasks}</span> tasks
                  </div>
                  <div className="px-3 py-1.5 rounded-lg bg-[#0D0F15] border border-[#202530] text-[11px] text-[#969DAD]">
                    <span className="font-bold text-[#34D399] font-mono">{(totalMonthMinutes / 60).toFixed(1)}</span> hrs
                  </div>
                </div>
              </div>

              {/* Heatmap Matrix: 10 columns x 3 rows on desktop, 5 cols on mobile */}
              <div className="bg-[#0D0F15] border border-[#202530] rounded-xl p-4 sm:p-5">
                <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 sm:gap-2.5">
                  {past30Days.map((day) => {
                    let colorClass = 'bg-[#181C26] border-[#242A38] text-[#555E70]';
                    if (day.tasks === 1) {
                      colorClass = 'bg-[#4C3B8A] border-[#6B52BD] text-[#D8D2FF]';
                    } else if (day.tasks === 2) {
                      colorClass = 'bg-[#6E54D4] border-[#8B7CFF] text-[#FFFFFF]';
                    } else if (day.tasks >= 3) {
                      colorClass = 'bg-[#8B7CFF] border-[#A79BFF] text-[#090B10] shadow-[0_0_8px_rgba(139,124,255,0.4)]';
                    }

                    return (
                      <div
                        key={day.dateStr}
                        onMouseEnter={() => setHoveredDay(day)}
                        onMouseLeave={() => setHoveredDay(null)}
                        className={`group relative flex flex-col items-center justify-center h-10 rounded-lg border text-xs font-mono font-semibold transition-all duration-150 hover:scale-105 cursor-pointer ${colorClass}`}
                      >
                        {day.tasks > 0 ? (
                          <span>{day.tasks}</span>
                        ) : (
                          <span className="text-[10px] text-[#424B5C] font-normal">{day.label.split(' ')[1]}</span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Dynamic Day Inspector & Legend */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between text-[11px] text-[#70798B] mt-4 pt-3 border-t border-[#1C202B] gap-2">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 text-[#8B7CFF]" />
                    {hoveredDay ? (
                      <span className="text-[#F4F5F8] font-medium">
                        <strong className="text-[#8B7CFF]">{hoveredDay.label}</strong>: {hoveredDay.tasks} task{hoveredDay.tasks === 1 ? '' : 's'} completed ({hoveredDay.minutes} mins focus)
                      </span>
                    ) : (
                      <span>{past30Days[0]?.label} — {past30Days[past30Days.length - 1]?.label} (Hover a day to inspect)</span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 self-end sm:self-auto">
                    <span>Less</span>
                    <div className="w-2.5 h-2.5 rounded-sm bg-[#181C26] border border-[#242A38]" />
                    <div className="w-2.5 h-2.5 rounded-sm bg-[#4C3B8A] border border-[#6B52BD]" />
                    <div className="w-2.5 h-2.5 rounded-sm bg-[#6E54D4] border border-[#8B7CFF]" />
                    <div className="w-2.5 h-2.5 rounded-sm bg-[#8B7CFF] border border-[#A79BFF]" />
                    <span>More</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Topic Health */}
            <div className="bg-[#151821] border border-[#282E3B] rounded-2xl p-6">
              <h2 className="text-base font-semibold text-[#F4F5F8] mb-4">Topic Health</h2>
              {topics.length === 0 ? (
                <p className="text-xs text-[#969DAD]">Complete tasks to see topic health.</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {topics.map((t) => (
                    <div
                      key={t.learningUnitId}
                      className="bg-[#0D0F15] border border-[#202530] border-l-4 rounded-xl p-3"
                      style={{ borderLeftColor: HEALTH_COLORS[t.health] }}
                    >
                      <span className="text-sm font-semibold text-[#F4F5F8] truncate block">{t.title}</span>
                      <span className="text-[10px] text-[#70798B] truncate block">{t.goalTitle}</span>
                      <div className="flex items-center justify-between mt-2 text-[11px]">
                        <span className="font-mono font-bold text-[#F4F5F8]">{`${t.completionPercentage}%`}</span>
                        <span style={{ color: HEALTH_COLORS[t.health] }}>
                          {{ NOT_STARTED: 'Not started', ACTIVE: 'Active', STRONG: 'Strong', STALE: `Stale · ${t.daysSinceLastPracticed}d ago`, WEAK: 'Weak · recall failed' }[t.health]}
                        </span>
                      </div>
                      {(t.health === 'STALE' || t.health === 'WEAK') && (
                        <>
                        <button
                          disabled={reviewingUnitId !== null}
                          onClick={async () => {
                            setReviewingUnitId(t.learningUnitId);
                            try {
                              const created = await createReviewTask(t.learningUnitId);
                              setQueuedReview({ unitId: t.learningUnitId, title: created.title });
                            } catch (err) {
                              console.error('Failed to add review task:', err);
                            } finally {
                              setReviewingUnitId(null);
                            }
                          }}
                          className="mt-2 w-full text-[11px] font-semibold rounded-md py-1 border border-[#F59E0B]/40 text-[#F59E0B] hover:bg-[#F59E0B]/10 disabled:opacity-50"
                        >
                          {reviewingUnitId === t.learningUnitId ? 'Adding…' : 'Review'}
                        </button>
                        {queuedReview?.unitId === t.learningUnitId && (
                          <span className="mt-1 text-[10px] text-[#969DAD] truncate block">Queued: {queuedReview.title}</span>
                        )}
                        </>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Actionable Intelligence Block */}
            <div className="bg-[#151821] border border-[#282E3B] rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-1.5 rounded-lg bg-[#8B7CFF]/15 text-[#8B7CFF]">
                  <Lightbulb className="h-4 w-4" />
                </div>
                <h2 className="text-sm font-semibold uppercase tracking-wider text-[#F4F5F8]">
                  Actionable Execution Insights
                </h2>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="bg-[#0D0F15] border border-[#202530] rounded-xl p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#34D399] mb-1">
                    <Sparkles className="h-3.5 w-3.5" />
                    Momentum Status
                  </div>
                  <p className="text-xs text-[#969DAD] leading-relaxed">
                    {streakDays >= 3
                      ? `Strong execution consistency with a ${streakDays}-day streak. Keep your daily focus block scheduled to preserve momentum.`
                      : 'Build your habit momentum by completing at least 1 task in My Day today to extend your streak.'}
                  </p>
                </div>

                <div className="bg-[#0D0F15] border border-[#202530] rounded-xl p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#FBBF24] mb-1">
                    <AlertCircle className="h-3.5 w-3.5" />
                    Pacing & Bottlenecks
                  </div>
                  <p className="text-xs text-[#969DAD] leading-relaxed">
                    {slowGoals.length > 0
                      ? `${slowGoals.length} goal(s) currently at 0% progress (${slowGoals.map(g => g.title).join(', ')}). Consider starting with Topic 1 to unlock velocity.`
                      : highMomentumGoals.length > 0
                      ? `${highMomentumGoals.length} goal(s) are past the 50% threshold. You are in the final delivery stretch!`
                      : 'All active goals are advancing steadily along their scheduled curriculums.'}
                  </p>
                </div>

                <div className="bg-[#0D0F15] border border-[#202530] rounded-xl p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#8B7CFF] mb-1">
                    <Gauge className="h-3.5 w-3.5" />
                    Time Calibration ({velocityMultiplier}x)
                  </div>
                  <p className="text-xs text-[#969DAD] leading-relaxed">
                    {velocityMultiplier > 1
                      ? `You average ${velocityMultiplier}x baseline estimates on completed tasks. Goal projections are scaled up to match your real pace.`
                      : velocityMultiplier < 1
                      ? `You finish tasks faster than baseline (${velocityMultiplier}x). Goal timelines are calibrated to your faster execution speed.`
                      : 'Using 1.0x baseline estimates. Log 4+ timed focus sessions in My Day to personalize your pace multiplier.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Goal Progress Velocity */}
            <div className="bg-[#151821] border border-[#282E3B] rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-base font-semibold text-[#F4F5F8]">
                    Goal Execution Velocity
                  </h2>
                  <p className="text-xs text-[#969DAD] mt-0.5">
                    Individual completion rates and target horizons.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {goals.map((g) => {
                  const progress = g.progress || 0;
                  const DomainIcon = DOMAIN_ICONS[g.domain?.toUpperCase() || ''] || Target;
                  return (
                    <div
                      key={g.id}
                      onClick={() => navigate(`/goals/${g.id}`)}
                      className="p-4 rounded-xl border border-[#202530] bg-[#0D0F15] hover:border-[#8B7CFF]/40 cursor-pointer transition-all"
                    >
                      <div className="flex items-center justify-between gap-4 mb-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="p-1.5 rounded-lg bg-[#24203C] text-[#8B7CFF]">
                            <DomainIcon className="h-3.5 w-3.5" />
                          </div>
                          <div>
                            <span className="text-sm font-semibold text-[#F4F5F8] truncate block">
                              {g.title}
                            </span>
                            <span className="text-[10px] text-[#70798B] font-mono">
                              #G-{g.id} • {g.domain?.replace('_', ' ')}
                            </span>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-[#F4F5F8] font-mono shrink-0">
                          {progress}%
                        </span>
                      </div>

                      <div className="h-2 w-full bg-[#1B1F2A] rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            progress === 100 ? 'bg-[#34D399]' : 'bg-[#8B7CFF]'
                          }`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-[#969DAD] mt-2.5">
                        <span>Target: {g.targetDate || 'Flexible'}</span>
                        <span>{g.hoursPerDay || 1} hrs/day commitment</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

export default Analytics_page;
