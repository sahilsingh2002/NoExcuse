import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Sidebar from '@/components/sidebar/Sidebar';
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

  useEffect(() => {
    let isMounted = true;
    const loadGoal = async () => {
      const numericId = Number(goalId);
      
      try {
        // Try direct get by ID first
        try {
          const directRes = await axios.get<GoalResponseDTO>(`/api/goals/${numericId}`, {
            withCredentials: true,
          });
          if (isMounted && directRes.data) {
            setGoal(directRes.data);
            setIsMock(false);
            setLoading(false);
            return;
          }
        } catch {
          // Direct fetch failed, fallback to list check
        }

        const goals = await fetchUserGoals();
        const found = goals.find((g) => g.id === numericId);
        if (isMounted && found) {
          setGoal(found);
          setIsMock(false);
          setLoading(false);
          return;
        }
      } catch (err) {
        console.warn("Backend goals fetch skipped or failed, checking demo fallback:", err);
      }

      // If backend has no matching goal or is empty, use mock fallback
      if (isMounted) {
        const mockMatch = FALLBACK_GOALS[numericId] || FALLBACK_GOALS[1];
        setGoal(mockMatch);
        setIsMock(true);
        setLoading(false);
      }
    };

    loadGoal();
    return () => {
      isMounted = false;
    };
  }, [goalId]);

  return (
    <div className="h-full flex bg-background">
      <Sidebar />
      <main className="flex-1 h-screen overflow-y-auto p-4 sm:p-8 lg:p-12">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Top navigation */}
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/home')}
              className="gap-2 text-xs font-semibold hover:bg-secondary rounded-full px-3"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Button>
            {isMock && (
              <span className="text-[11px] font-semibold text-muted-foreground bg-secondary/80 border border-border px-3 py-1 rounded-full">
                Demo Curriculum Mode
              </span>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center p-16">
              <Loader2 className="h-8 w-8 text-primary animate-spin" />
            </div>
          ) : goal ? (
            <RoadmapView
              goalId={goal.id || 1}
              goalTitle={goal.title || "Curriculum Roadmap"}
              goalDomain={goal.domain}
              useMockData={isMock}
            />
          ) : (
            <div className="text-center p-12 border border-dashed rounded-2xl">
              <h3 className="text-lg font-heading font-semibold mb-2">Goal Not Found</h3>
              <p className="text-sm text-muted-foreground mb-4">The requested goal roadmap could not be loaded.</p>
              <Button onClick={() => navigate('/home')}>Return Home</Button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default Roadmap_page;
