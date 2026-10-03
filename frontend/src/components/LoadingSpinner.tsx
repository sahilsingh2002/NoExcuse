import { Zap } from 'lucide-react';

function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center justify-center h-screen w-screen bg-background gap-6">
      <div className="relative">
        <div className="h-16 w-16 rounded-full border-[3px] border-primary/20 border-t-primary animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <Zap className="h-5 w-5 text-primary animate-pulse" />
        </div>
      </div>
      <div className="text-center animate-fade-in">
        <h2 className="text-xl font-heading font-bold text-gradient">
          NoExcuse
        </h2>
        <p className="text-sm text-muted-foreground mt-1">Loading your workspace…</p>
      </div>
    </div>
  );
}

export default LoadingSpinner;