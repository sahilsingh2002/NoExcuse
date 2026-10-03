import { Sparkles, ArrowRight } from "lucide-react";

interface RecommendationCardProps {
  title: string;
  description: string;
  actionText: string;
  onAction?: () => void;
}

export function RecommendationCard({ title, description, actionText, onAction }: RecommendationCardProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-intelligence/20 bg-gradient-to-br from-card to-intelligence/5 p-5 lg:p-6 shadow-sm group">
      {/* Subtle glow effect */}
      <div className="absolute -right-20 -top-20 h-40 w-40 rounded-full bg-intelligence/20 blur-3xl transition-all duration-700 group-hover:bg-intelligence/30" />
      
      <div className="relative z-10 flex items-start gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-intelligence/10 text-intelligence shadow-inner">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-heading text-lg font-semibold mb-1">{title}</h3>
          <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
            {description}
          </p>
          <button
            onClick={onAction}
            className="flex items-center gap-2 text-sm font-semibold text-intelligence hover:text-intelligence/80 transition-colors"
          >
            {actionText}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </div>
  );
}
