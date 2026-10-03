import { Flame, Target } from "lucide-react";
import { cn } from "@/lib/utils";

interface StreakCardProps {
  streakDays: number;
  weeklyProgress: number;
  backlogHours: number;
}

export function StreakCard({ streakDays, weeklyProgress, backlogHours }: StreakCardProps) {
  // Mock last 7 days history: true = completed, false = missed
  const weekHistory = [true, true, true, false, true, true, true];

  return (
    <div className="rounded-2xl border border-border bg-card p-5 lg:p-6 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-heading text-lg font-semibold">You Are On Track</h3>
        <div className="flex items-center gap-1.5 rounded-full bg-success/10 px-3 py-1 text-sm font-semibold text-success">
          <Flame className="h-4 w-4" />
          {streakDays} Days
        </div>
      </div>

      <div className="mb-6">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-muted-foreground font-medium">This Week</span>
          <span className="font-bold">{weeklyProgress}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full bg-primary transition-all duration-1000 ease-out rounded-full"
            style={{ width: `${weeklyProgress}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
        <div>
          <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wide font-semibold">Consistency</p>
          <div className="flex gap-1.5">
            {weekHistory.map((completed, i) => (
              <div
                key={i}
                className={cn(
                  "h-6 flex-1 rounded-sm",
                  completed ? "bg-success" : "bg-secondary"
                )}
                title={completed ? "Completed" : "Missed"}
              />
            ))}
          </div>
        </div>
        <div>
          <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wide font-semibold">Backlog</p>
          <div className="flex items-center gap-2">
            <Target className={cn("h-4 w-4", backlogHours > 0 ? "text-warning" : "text-success")} />
            <span className={cn("font-bold", backlogHours > 0 ? "text-warning" : "text-success")}>
              {backlogHours > 0 ? `${backlogHours}h remaining` : "All caught up"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
