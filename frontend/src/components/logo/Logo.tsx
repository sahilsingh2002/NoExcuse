import { Zap } from 'lucide-react';

function Logo() {
  return (
    <div id="LogoID" className="hidden md:flex items-center gap-x-2.5">
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 shadow-lg shadow-indigo-500/20">
        <Zap className="h-4 w-4 text-white" />
      </div>
      <span className="font-heading font-bold text-lg text-gradient">
        NoExcuse
      </span>
    </div>
  );
}

export default Logo;
