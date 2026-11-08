import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  CalendarDays, 
  Flame, 
  Save, 
  Check, 
  ArrowRight, 
  Target,
  Loader2 
} from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { fetchUserGoals, GoalResponseDTO } from '@/lib/goals';
import { fetchStreak } from '@/lib/tasks';

export function WeeklyReview_page() {
  const navigate = useNavigate();
  const [goals, setGoals] = useState<GoalResponseDTO[]>([]);
  const [streakDays, setStreakDays] = useState(0);
  const [loading, setLoading] = useState(true);

  // Reflection states stored locally
  const [wentWell, setWentWell] = useState(() => localStorage.getItem('noexcuse_review_well') || '');
  const [blockers, setBlockers] = useState(() => localStorage.getItem('noexcuse_review_blockers') || '');
  const [nextWeekPlan, setNextWeekPlan] = useState(() => localStorage.getItem('noexcuse_review_next') || '');
  const [savedStatus, setSavedStatus] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const loadData = async () => {
      setLoading(true);
      try {
        const [userGoals, streakData] = await Promise.all([
          fetchUserGoals(),
          fetchStreak().catch(() => ({ streakDays: 0 })),
        ]);
        if (isMounted) {
          setGoals(userGoals);
          setStreakDays(streakData.streakDays);
        }
      } catch (err) {
        console.error('Error loading weekly review:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleSaveNotes = () => {
    localStorage.setItem('noexcuse_review_well', wentWell);
    localStorage.setItem('noexcuse_review_blockers', blockers);
    localStorage.setItem('noexcuse_review_next', nextWeekPlan);
    setSavedStatus(true);
    toast.success("Weekly reflection saved. Next week plan updated!");
    setTimeout(() => setSavedStatus(false), 2000);
  };

  const progressingGoals = goals.filter((g) => (g.progress || 0) > 0);
  const slowGoals = goals.filter((g) => (g.progress || 0) === 0);

  return (
    <AppLayout>
      <div className="p-4 sm:p-8 lg:p-12 max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#282E3B] pb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold text-[#8B7CFF] uppercase tracking-wider flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5" />
                Adaptive Review
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-[#F4F5F8]">
              Weekly Review
            </h1>
            <p className="text-xs sm:text-sm text-[#969DAD] mt-0.5">
              Reflect on your momentum, identify blockers, and calibrate next week's execution schedule.
            </p>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#FBBF24]/30 bg-[#FBBF24]/10 text-xs font-semibold text-[#FBBF24]">
            <Flame className="h-4 w-4" />
            <span>{streakDays} Day Streak</span>
          </div>
        </div>

        {/* Execution Snapshot Cards */}
        {loading ? (
          <div className="flex items-center justify-center p-16 bg-[#151821] border border-[#282E3B] rounded-2xl">
            <Loader2 className="h-8 w-8 text-[#8B7CFF] animate-spin" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="bg-[#151821] border border-[#282E3B] rounded-xl p-4">
            <span className="text-[11px] font-semibold text-[#969DAD] uppercase tracking-wider block">
              Weekly Consistency
            </span>
            <div className="text-2xl font-bold text-[#F4F5F8] mt-1.5">
              {streakDays >= 7 ? '100%' : `${Math.round((streakDays / 7) * 100)}%`}
            </div>
            <span className="text-[11px] text-[#34D399] mt-0.5 block">
              {streakDays} active days logged
            </span>
          </div>

          <div className="bg-[#151821] border border-[#282E3B] rounded-xl p-4">
            <span className="text-[11px] font-semibold text-[#969DAD] uppercase tracking-wider block">
              Goals Moving Forward
            </span>
            <div className="text-2xl font-bold text-[#8B7CFF] mt-1.5 font-mono">
              {progressingGoals.length}
            </div>
            <span className="text-[11px] text-[#969DAD] mt-0.5 block">
              Active progress recorded
            </span>
          </div>

          <div className="bg-[#151821] border border-[#282E3B] rounded-xl p-4">
            <span className="text-[11px] font-semibold text-[#969DAD] uppercase tracking-wider block">
              Needs Attention
            </span>
            <div className="text-2xl font-bold text-[#FBBF24] mt-1.5 font-mono">
              {slowGoals.length}
            </div>
            <span className="text-[11px] text-[#969DAD] mt-0.5 block">
              0% progress to date
            </span>
          </div>
        </div>

        {/* Goals Progress Status */}
        <div className="bg-[#151821] border border-[#282E3B] rounded-2xl p-6">
          <h2 className="text-base font-semibold text-[#F4F5F8] mb-1">
            Goal Execution Status
          </h2>
          <p className="text-xs text-[#969DAD] mb-4">
            Review how your roadmaps performed against your targets this week.
          </p>

          {goals.length === 0 ? (
            <div className="text-center py-6 border border-dashed border-[#282E3B] rounded-xl text-xs text-[#969DAD]">
              No active goals found.
            </div>
          ) : (
            <div className="space-y-3">
              {goals.map((g) => (
                <div
                  key={g.id}
                  onClick={() => navigate(`/goals/${g.id}`)}
                  className="flex items-center justify-between p-3.5 rounded-xl border border-[#202530] bg-[#0D0F15] hover:border-[#8B7CFF]/40 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-1.5 rounded-lg bg-[#24203C] text-[#8B7CFF]">
                      <Target className="h-3.5 w-3.5" />
                    </div>
                    <span className="text-sm font-medium text-[#F4F5F8] truncate">
                      {g.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-bold font-mono text-[#8B7CFF]">
                      {g.progress || 0}%
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#70798B]" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Reflection Prompts Section */}
        <div className="bg-[#151821] border border-[#282E3B] rounded-2xl p-6 space-y-6">
          <div>
            <h2 className="text-base font-semibold text-[#F4F5F8]">
              Execution Calibration & Reflection
            </h2>
            <p className="text-xs text-[#969DAD] mt-0.5">
              Answer honestly to build self-awareness and adapt your roadmap for the coming week.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-[#34D399] uppercase tracking-wider block mb-1.5">
                1. What went well this week?
              </label>
              <textarea
                value={wentWell}
                onChange={(e) => setWentWell(e.target.value)}
                placeholder="Completed binary search problems, held 2 hours daily study consistency..."
                rows={3}
                className="w-full rounded-xl bg-[#0D0F15] border border-[#282E3B] p-3 text-sm text-[#F4F5F8] placeholder-[#70798B] focus:border-[#8B7CFF] focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[#FBBF24] uppercase tracking-wider block mb-1.5">
                2. What prevented you from completing your plan?
              </label>
              <textarea
                value={blockers}
                onChange={(e) => setBlockers(e.target.value)}
                placeholder="Underestimated dynamic programming difficulty, fatigue after work on Thursday..."
                rows={3}
                className="w-full rounded-xl bg-[#0D0F15] border border-[#282E3B] p-3 text-sm text-[#F4F5F8] placeholder-[#70798B] focus:border-[#8B7CFF] focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[#8B7CFF] uppercase tracking-wider block mb-1.5">
                3. What should change next week?
              </label>
              <textarea
                value={nextWeekPlan}
                onChange={(e) => setNextWeekPlan(e.target.value)}
                placeholder="Shift study block to early morning before work, review missed concepts on Saturday..."
                rows={3}
                className="w-full rounded-xl bg-[#0D0F15] border border-[#282E3B] p-3 text-sm text-[#F4F5F8] placeholder-[#70798B] focus:border-[#8B7CFF] focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div className="flex items-center justify-end pt-2">
            <Button
              onClick={handleSaveNotes}
              className="bg-[#8B7CFF] hover:bg-[#9B8EFF] text-[#090B10] font-semibold text-xs px-5 h-9 rounded-lg gap-2"
            >
              {savedStatus ? (
                <>
                  <Check className="h-3.5 w-3.5 stroke-[3]" />
                  Saved
                </>
              ) : (
                <>
                  <Save className="h-3.5 w-3.5" />
                  Save Review Notes
                </>
              )}
            </Button>
          </div>
        </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}

export default WeeklyReview_page;
