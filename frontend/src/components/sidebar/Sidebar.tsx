import { 
  ChevronsLeft, 
  MenuIcon, 
  Home, 
  PlusCircle, 
  Target, 
  Zap, 
  LogOut, 
  CalendarDays, 
  CheckSquare, 
  BarChart3, 
  Settings, 
  Briefcase 
} from 'lucide-react';
import { ElementRef, useRef, useState, useEffect, useCallback } from 'react';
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

const WORKSPACE_NAV = [
  { icon: Home, label: 'Overview', href: '/home' },
  { icon: CheckSquare, label: 'My Day', href: '/my-day' },
  { icon: BarChart3, label: 'Analytics', href: '/analytics' },
];

const PERSONAL_NAV = [
  { icon: CalendarDays, label: 'Weekly Review', href: '/weekly-review' },
];

const getGoalIcon = (domain?: string) => {
  switch (domain?.toUpperCase()) {
    case 'INTERVIEW_PREP': return Target;
    case 'LEARN_TECHNOLOGY': return Zap;
    case 'CAREER_SWITCH': return Briefcase;
    default: return Target;
  }
};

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

    // Refresh sidebar goals whenever a goal is created or deleted
    const handleGoalsUpdated = () => {
      loadGoals();
    };
    window.addEventListener("goals-updated", handleGoalsUpdated);

    return () => {
      isMounted = false;
      window.removeEventListener("goals-updated", handleGoalsUpdated);
    };
  }, []);

  const resetWidth = useCallback(() => {
    if (sidebarRef.current && navbarRef.current) {
      setIsCollapsed(false);
      setIsResetting(true);
      sidebarRef.current.style.width = isMobile ? "100%" : "240px";
      navbarRef.current.style.setProperty("width", isMobile ? "0" : "Calc(100%-240px)");
      navbarRef.current.style.setProperty("left", isMobile ? "100%" : "240px");
      setTimeout(() => setIsResetting(false), 200);
    }
  }, [isMobile]);

  const collapse = useCallback(() => {
    if (sidebarRef.current && navbarRef.current) {
      setIsCollapsed(true);
      setIsResetting(true);
      sidebarRef.current.style.width = "0";
      navbarRef.current.style.setProperty("width", "100%");
      navbarRef.current.style.setProperty("left", "0");
      setTimeout(() => setIsResetting(false), 200);
    }
  }, []);

  useEffect(() => {
    if (isMobile) collapse();
    else resetWidth();
  }, [isMobile, collapse, resetWidth]);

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
    if (newWidth < 220) newWidth = 220;
    if (newWidth > 400) newWidth = 400;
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

  const Logout = async () => {
    try {
      await axios.post("/api/auth/logout", {}, { withCredentials: true });
    } catch (err) {
      console.log("Error : ", err);
    } finally {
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
          "group/sidebar h-full overflow-y-auto relative flex w-60 flex-col z-[99999] select-none",
          isResetting && "transition-all ease-in-out duration-200",
          isMobile && "w-0"
        )}
      >
        <div className="flex h-full flex-col border-r border-[#282E3B] bg-[#0D0F15] px-3 py-4 text-[#F4F5F8]">
          {/* Collapse button */}
          <div
            onClick={collapse}
            role="button"
            className={cn(
              "h-7 w-7 flex items-center justify-center text-[#70798B] rounded-lg hover:bg-[#1B1F2A] hover:text-[#F4F5F8] absolute top-3 right-2 opacity-0 group-hover/sidebar:opacity-100 transition-all cursor-pointer",
              isMobile && "opacity-100"
            )}
            title="Collapse sidebar"
          >
            <ChevronsLeft className="h-4 w-4" />
          </div>

          {/* Brand */}
          <Link to="/home" className="mb-6 flex items-center gap-2.5 px-2 py-1 mt-1">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#8B7CFF] text-[#090B10] shadow-sm font-bold">
              <Zap className="h-4 w-4 fill-current stroke-[2.5]" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-heading font-bold tracking-tight text-[#F4F5F8]">
                NoExcuse
              </span>
              <span className="text-[10px] text-[#70798B] tracking-wide uppercase font-medium">
                Execution Space
              </span>
            </div>
          </Link>

          {/* Workspace Navigation */}
          <div className="space-y-4 px-1">
            <div>
              <p className="px-2.5 mb-1.5 text-[11px] font-semibold text-[#70798B] uppercase tracking-wider">
                Workspace
              </p>
              <nav className="space-y-0.5">
                {WORKSPACE_NAV.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.label}
                      to={item.href}
                      className={cn(
                        "flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors relative",
                        isActive
                          ? "bg-[#24203C] text-[#8B7CFF] font-semibold"
                          : "text-[#969DAD] hover:bg-[#151821] hover:text-[#F4F5F8]"
                      )}
                    >
                      <item.icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* My Goals Section */}
            <div>
              <div className="flex items-center justify-between px-2.5 mb-1.5 text-[11px] font-semibold text-[#70798B] uppercase tracking-wider">
                <span>My Goals</span>
                <Link
                  to="/goals/create"
                  className="hover:text-[#8B7CFF] transition-colors p-0.5 rounded"
                  title="Create new goal"
                >
                  <PlusCircle className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="space-y-0.5">
                {loadingGoals ? (
                  <div className="px-2.5 py-1.5 text-xs text-[#70798B] animate-pulse">
                    Loading goals...
                  </div>
                ) : goals.length === 0 ? (
                  <div className="px-2.5 py-3 text-xs text-[#70798B] text-center border border-dashed border-[#282E3B] rounded-lg my-1">
                    <p>No active goals</p>
                    <Link
                      to="/goals/create"
                      className="text-[#8B7CFF] hover:underline font-semibold block mt-1"
                    >
                      + Create Goal
                    </Link>
                  </div>
                ) : (
                  goals.slice(0, 6).map((g) => {
                    const isGoalActive = pathname === `/goals/${g.id}`;
                    const GoalIcon = getGoalIcon(g.domain);
                    return (
                      <Link
                        key={g.id}
                        to={`/goals/${g.id}`}
                        className={cn(
                          "flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors group",
                          isGoalActive
                            ? "bg-[#24203C] text-[#8B7CFF] font-semibold"
                            : "text-[#969DAD] hover:bg-[#151821] hover:text-[#F4F5F8]"
                        )}
                        title={g.title}
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <GoalIcon className="h-3.5 w-3.5 shrink-0 text-[#8B7CFF]/80 group-hover:text-[#8B7CFF]" />
                          <span className="truncate">{g.title}</span>
                        </div>
                        {g.progress !== undefined && (
                          <span className="text-[10px] text-[#70798B] shrink-0 font-medium">
                            {g.progress}%
                          </span>
                        )}
                      </Link>
                    );
                  })
                )}
              </div>
            </div>

            {/* Personal Navigation */}
            <div>
              <p className="px-2.5 mb-1.5 text-[11px] font-semibold text-[#70798B] uppercase tracking-wider">
                Personal
              </p>
              <nav className="space-y-0.5">
                {PERSONAL_NAV.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.label}
                      to={item.href}
                      className={cn(
                        "flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors relative",
                        isActive
                          ? "bg-[#24203C] text-[#8B7CFF] font-semibold"
                          : "text-[#969DAD] hover:bg-[#151821] hover:text-[#F4F5F8]"
                      )}
                    >
                      <item.icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* User section footer */}
          <div className="mt-auto border-t border-[#282E3B] pt-3 px-1">
            <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-[#151821] transition-colors">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1B1F2A] border border-[#282E3B] text-xs font-bold text-[#8B7CFF]">
                {userInitial}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-[#F4F5F8] truncate">{user.name || 'User'}</p>
                <p className="text-[11px] text-[#70798B] truncate">{user.email}</p>
              </div>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-[#70798B] hover:text-[#F4F5F8] hover:bg-transparent">
                    <Settings className="h-3.5 w-3.5" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent side="right" className="w-48 p-1.5 bg-[#151821] border-[#282E3B] text-[#F4F5F8]">
                  <button
                    onClick={Logout}
                    className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-rose-400 hover:bg-[#1B1F2A] transition-colors"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Log Out</span>
                  </button>
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </div>

        {/* Resizer Handle */}
        <div
          onMouseDown={handleMouseDown}
          onClick={resetWidth}
          className="opacity-0 group-hover/sidebar:opacity-100 transition cursor-ew-resize absolute h-full w-1 bg-[#282E3B] right-0 top-0"
        />
      </aside>

      {/* Floating Toggle on Mobile / Collapsed */}
      <div
        ref={navbarRef}
        className={cn(
          "absolute top-0 z-[99999] left-60 w-[calc(100%-240px)]",
          isResetting && "transition-all ease-in-out duration-200",
          isMobile && "left-0 w-full"
        )}
      >
        {isCollapsed && (
          <nav className="bg-transparent px-3 py-2 w-full">
            <MenuIcon
              onClick={resetWidth}
              role="button"
              className="h-6 w-6 text-[#969DAD] hover:text-[#F4F5F8] cursor-pointer"
            />
          </nav>
        )}
      </div>
    </div>
  );
}

export default Sidebar;
