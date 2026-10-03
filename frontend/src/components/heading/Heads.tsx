import { ArrowRight } from 'lucide-react';
import { Button } from '../ui/button';
import { Link } from 'react-router-dom';

function Heads() {
  return (
    <div className="max-w-4xl space-y-6 px-4 animate-fade-up">
      <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
        </span>
        Goal Execution System
      </div>

      <h1 className="font-heading text-4xl sm:text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.1]">
        No More Excuses.
        <br />
        <span className="text-gradient">
          Just Results.
        </span>
      </h1>

      <p className="text-lg sm:text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed">
        Plan, track, and crush your goals with a system designed to keep you accountable.
      </p>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
        <Link to="/signup">
          <Button className="h-12 px-8 text-base font-semibold bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600 text-white shadow-xl shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all duration-300 border-0 group">
            Get Started Free
            <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
          </Button>
        </Link>
        <Link to="/home">
          <Button variant="outline" className="h-12 px-8 text-base font-medium border-border/60 hover:bg-accent transition-all duration-300">
            Enter Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
}

export default Heads;
