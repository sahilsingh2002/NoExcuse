import { ChevronsLeft, MenuIcon, Home, PlusCircle, Target, Zap, LogOut } from 'lucide-react';
import { ElementRef, useRef, useState, useEffect } from 'react';
import { useMediaQuery } from 'usehooks-ts';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useSelector, useDispatch } from 'react-redux';
import axios from 'axios';
import { changeUser } from '@/redux/slices/userSlice';
import { fetchUserGoals, GoalResponseDTO } from '@/lib/goals';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from '../ui/button';
import type { RootState } from '@/redux/store';

const PRIMARY_NAV = [
  { icon: Home, label: 'Dashboard', href: '/home' },
  { icon: PlusCircle, label: 'New Goal', href: '/goals/create' },
];

function Sidebar() {
  const user = useSelector((state: RootState) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isMobile = useMediaQuery("(max-width: 768px)");
  const isResizingRef = useRef(false);
  const sidebarRef = useRef<ElementRef<"aside">>(null);
  const navbarRef = useRef<ElementRef<"div">>(null);
  const [isResetting, setIsResetting] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(isMobile);

  const [goals, setGoals] = useState<GoalResponseDTO[]>([]);
  const [loadingGoals, setLoadingGoals] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const loadGoals = async () => {
      try {
        const data = await fetchUserGoals();
        if (isMounted) {
          setGoals(data);
        }
      } catch (err) {
        console.warn("Could not load user goals for sidebar:", err);
      } finally {
        if (isMounted) setLoadingGoals(false);
      }
    };
    loadGoals();
    return () => {
      isMounted = false;
    };
  }, [pathname]);

  useEffect(() => {
    if (isMobile) collapse();
    else resetWidth();
  }, [isMobile]);

  const handleMouseDown = (event: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    event.preventDefault();
    event.stopPropagation();
    isResizingRef.current = true;
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  const handleMouseMove = (event: Event) => {
    const mouseEvent = event as MouseEvent;
    if (!isResizingRef.current) return;
    let newWidth = mouseEvent.clientX;
    if (newWidth < 240) newWidth = 240;
    if (newWidth > 480) newWidth = 480;
    if (sidebarRef.current && navbarRef.current) {
      sidebarRef.current.style.width = newWidth + "px";
      navbarRef.current.style.width = newWidth + "px";
      navbarRef.current.style.setProperty("left", `${newWidth}px`);
      navbarRef.current.style.setProperty("width", `calc(100%-${newWidth}px)`);
    }
  };

  const handleMouseUp = () => {
    isResizingRef.current = false;
    document.removeEventListener("mousemove", handleMouseMove);
    document.removeEventListener("mouseup", handleMouseUp);
  };

  const resetWidth = () => {
    if (sidebarRef.current && navbarRef.current) {
      setIsCollapsed(false);
      setIsResetting(true);
      sidebarRef.current.style.width = isMobile ? "100%" : "240px";
      navbarRef.current.style.setProperty("width", isMobile ? "0" : "Calc(100%-480px)");
      navbarRef.current.style.setProperty("left", isMobile ? "100%" : "240px");
      setTimeout(() => setIsResetting(false), 300);
    }
  };

  const collapse = () => {
    if (sidebarRef.current && navbarRef.current) {
      setIsCollapsed(true);
      setIsResetting(true);
      sidebarRef.current.style.width = "0";
      navbarRef.current.style.setProperty("width", "100%");
      navbarRef.current.style.setProperty("left", "0");
      setTimeout(() => setIsResetting(false), 300);
    }
  };

  const Logout = async () => {
    try {
      await axios.get("/api/logout");
      dispatch(changeUser({ username: "", email: "", name: "" }));
      navigate('/login');
    } catch (err) {
      console.log("Error : ", err);
      dispatch(changeUser({ username: "", email: "", name: "" }));
      navigate('/login');
    }
  };

  const userInitial = user?.name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'U';

  return (
    <div className={`relative h-screen ${isCollapsed ? "w-0" : "w-fit"}`}>
      <aside
        ref={sidebarRef}
        id="sidebar"
        className={cn(
          "group/sidebar h-full overflow-y-auto relative flex w-60 flex-col z-[99999]",
          isResetting && "transition-all ease-in-out duration-300",
          isMobile && "w-0"
        )}
      >
        <div className="flex h-full flex-col border-r border-border bg-background px-3 py-4">
          {/* Collapse button */}
          <div
            onClick={collapse}
            role="button"
            className={cn(
              "h-7 w-7 flex items-center justify-center text-muted-foreground rounded-lg hover:bg-accent absolute top-3 right-2 opacity-0 group-hover/sidebar:opacity-100 transition-all cursor-pointer",
              isMobile && "opacity-100"
            )}
          >
            <ChevronsLeft className="h-5 w-5" />
          </div>

          {/* Brand */}
          <div className="mb-6 flex items-center gap-3 px-3 py-2 mt-2">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent shadow-lg shadow-primary/20">
              <Zap className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-heading font-bold tracking-tight text-foreground">
              NoExcuse
            </span>
          </div>

          {/* Primary Navigation */}
          <nav className="space-y-1 px-1">
            {PRIMARY_NAV.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.label}
                  to={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 relative group",
                    isActive
                      ? "bg-primary/10 text-primary font-semibold"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  )}
                >
                  {isActive && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-primary" />
                  )}
                  <item.icon className="h-[18px] w-[18px]" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Goals Section */}
          <div className="mt-6 flex-1 overflow-y-auto px-1 space-y-2">
            <div className="flex items-center justify-between px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <span>My Goals</span>
              <Link
                to="/goals/create"
                className="hover:text-primary transition-colors p-0.5 rounded"
                title="Create new goal"
              >
                <PlusCircle className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="space-y-1 mt-1">
              {loadingGoals ? (
                <div className="px-3 py-2 text-xs text-muted-foreground animate-pulse">
                  Loading goals...
                </div>
              ) : goals.length === 0 ? (
                <div className="px-3 py-3 text-xs text-muted-foreground text-center border border-dashed border-border/60 rounded-xl my-1">
                  <p>No active goals</p>
                  <Link
                    to="/goals/create"
                    className="text-primary hover:underline font-semibold block mt-1"
                  >
                    + Create a goal
                  </Link>
                </div>
              ) : (
                goals.map((g) => {
                  const isGoalActive = pathname === `/goals/${g.id}`;
                  return (
                    <Link
                      key={g.id}
                      to={`/goals/${g.id}`}
                      className={cn(
                        "flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition-all group relative",
                        isGoalActive
                          ? "bg-primary/10 text-primary font-semibold"
                          : "text-muted-foreground hover:bg-accent hover:text-foreground"
                      )}
                    >
                      {isGoalActive && (
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-4 rounded-r-full bg-primary" />
                      )}
                      <Target className="h-3.5 w-3.5 shrink-0 text-primary/80 group-hover:text-primary" />
                      <span className="truncate flex-1">{g.title}</span>
                    </Link>
                  );
                })
              )}
            </div>
          </div>

          {/* User section */}
          <div className="mt-auto border-t border-border pt-4">
            <div className="flex items-center gap-3 px-2">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-sm font-bold text-white shadow-md shadow-indigo-500/15">
                {userInitial}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{user.name || 'User'}</p>
                <p className="text-xs text-muted-foreground truncate">{user.email}</p>
              </div>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 text-muted-foreground hover:text-foreground">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="1" />
                      <circle cx="19" cy="12" r="1" />
                      <circle cx="5" cy="12" r="1" />
                    </svg>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="z-[99999] w-48 p-2" align="end">
                  <Button
                    variant="ghost"
                    onClick={Logout}
                    className="w-full justify-start text-sm font-medium text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Log out
                  </Button>
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </div>

        {/* Resize handle */}
        <div
          onMouseDown={handleMouseDown}
          onClick={resetWidth}
          className="opacity-0 group-hover/sidebar:opacity-100 transition cursor-ew-resize absolute h-full w-1 bg-primary/10 right-0 top-0"
        />
      </aside>

      <div
        ref={navbarRef}
        className={cn(
          "absolute top-0 z-[99999] left-60 w-[calc(100%-240px)]",
          isResetting && "transition-all ease-in-out duration-300",
          isMobile && "left-0 w-full"
        )}
      >
        <nav className="bg-transparent px-3 py-2 w-full">
          {isCollapsed && (
            <MenuIcon
              onClick={resetWidth}
              role="button"
              className="h-6 w-6 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            />
          )}
        </nav>
      </div>
    </div>
  );
}

export default Sidebar;