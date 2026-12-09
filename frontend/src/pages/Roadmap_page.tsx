import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AppLayout from '@/components/layout/AppLayout';
import { RoadmapView } from '@/components/roadmap/RoadmapView';
import { fetchUserGoals, GoalResponseDTO } from '@/lib/goals';
import axios from 'axios';

// Demo fallback goals for exploration or mock mode
const FALLBACK_GOALS: Record<number, Partial<GoalResponseDTO>> = {
  1: {
    id: 1,
    title: "Crack Java Backend Interviews",
    domain: "Interview_Prep",
    description: "Master core Java, Spring Boot, and Microservices architecture.",
  },
  2: {
    id: 2,
    title: "Learn React Internals",
    domain: "Learn_Technology",
    description: "Deep dive into React fiber, hooks architecture, and performance optimization.",
  },
};

export function Roadmap_page() {
  const { goalId } = useParams<{ goalId: string }>();
  const navigate = useNavigate();

  const [goal, setGoal] = useState<GoalResponseDTO | Partial<GoalResponseDTO> | null>(null);
  const [isMock, setIsMock] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadGoal = useCallback(async (isInitial = false) => {
    const numericId = Number(goalId);
    if (isInitial) setLoading(true);

    try {
      // Try direct get by ID first
      try {
        const directRes = await axios.get<GoalResponseDTO>(`/api/goals/${numericId}`, {
          withCredentials: true,
        });
        if (directRes.data) {
          setGoal(directRes.data);
          setIsMock(false);
          if (isInitial) setLoading(false);
          return;
        }
      } catch {
        // Direct fetch failed, fallback to list check
      }

      const goals = await fetchUserGoals();
      const found = goals.find((g) => g.id === numericId);
      if (found) {
        setGoal(found);
        setIsMock(false);
        if (isInitial) setLoading(false);
        return;
      }
    } catch (err) {
      console.warn("Backend goals fetch skipped or failed, checking demo fallback:", err);
    }

    // If backend has no matching goal or is empty, use mock fallback
    const mockMatch = FALLBACK_GOALS[numericId] || FALLBACK_GOALS[1];
    setGoal(mockMatch);
    setIsMock(true);
    if (isInitial) setLoading(false);
  }, [goalId]);

  useEffect(() => {
    loadGoal(true);

    const handleGoalsUpdated = () => loadGoal(false);
    window.addEventListener('goals-updated', handleGoalsUpdated);
    return () => {
      window.removeEventListener('goals-updated', handleGoalsUpdated);
    };
  }, [loadGoal]);

  return (
    <AppLayout>
      <div className="p-4 sm:p-8 lg:p-12 max-w-4xl mx-auto space-y-6">
        {/* Top navigation */}
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/home')}
            className="gap-2 text-xs font-semibold text-[#969DAD] hover:text-[#F4F5F8] hover:bg-[#151821] rounded-lg px-3"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Overview
          </Button>
          {isMock && (
            <span className="text-[11px] font-semibold text-[#969DAD] bg-[#151821] border border-[#282E3B] px-3 py-1 rounded-full">
              Demo Curriculum Mode
            </span>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center p-16">
            <Loader2 className="h-8 w-8 text-[#8B7CFF] animate-spin" />
          </div>
        ) : goal ? (
          <RoadmapView
            goalId={goal.id || 1}
            goalTitle={goal.title || "Curriculum Roadmap"}
            goalDomain={goal.domain}
            targetDate={goal.targetDate}
            hoursPerDay={goal.hoursPerDay}
            useMockData={isMock}
          />
        ) : (
          <div className="text-center p-12 border border-dashed border-[#282E3B] rounded-2xl bg-[#151821]/40">
            <h3 className="text-lg font-heading font-semibold mb-2 text-[#F4F5F8]">Goal Not Found</h3>
            <p className="text-sm text-[#969DAD] mb-4">The requested goal roadmap could not be loaded.</p>
            <Button onClick={() => navigate('/home')}>Return Home</Button>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

export default Roadmap_page;
