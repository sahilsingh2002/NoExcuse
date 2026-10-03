import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ModeToggle } from "../mode-toggle";
import { useScrollTop } from "@/hooks/use-scroll-top";
import { cn } from "@/lib/utils";
import Logo from "../logo/Logo";

export default function Navbar() {
  const scrolled = useScrollTop();
  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-[99999] h-16 hidden md:flex items-center justify-between px-6 lg:px-10 transition-all duration-300",
        scrolled
          ? "glass border-b border-border/50 shadow-sm shadow-primary/5"
          : "bg-transparent"
      )}
    >
      <Link className="flex items-center" to="/">
        <Logo />
      </Link>

      <div className="flex items-center gap-3">
        <Link to="/login">
          <Button
            variant="ghost"
            className="text-sm font-medium hover:bg-primary/5 hover:text-primary transition-colors"
          >
            Log in
          </Button>
        </Link>
        <Link to="/signup">
          <Button className="text-sm font-medium bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600 text-white shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all duration-300 border-0">
            Get Started
          </Button>
        </Link>
        <ModeToggle />
      </div>
    </header>
  );
}
