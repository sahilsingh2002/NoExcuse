import axios from 'axios';

export interface ActivityHistoryDTO {
  date: string; // ISO date string YYYY-MM-DD
  tasksCompleted: number;
  totalMinutes: number;
}

// In-flight deduplication and short TTL cache (Ponytail Protocol)
let activeActivityPromise: Promise<ActivityHistoryDTO[]> | null = null;
let cachedActivity: { [days: number]: { data: ActivityHistoryDTO[]; timestamp: number } } = {};
const ACTIVITY_CACHE_TTL_MS = 2500; // 2.5s cache eliminates React StrictMode duplicate requests

export const invalidateActivityCache = () => {
  cachedActivity = {};
  activeActivityPromise = null;
};

// Invalidate cache immediately on goal/task updates across tabs/routes
if (typeof window !== 'undefined') {
  window.addEventListener('goals-updated', invalidateActivityCache);
  window.addEventListener('tasks-updated', invalidateActivityCache);
}

export const fetchActivityHistory = async (days: number = 30): Promise<ActivityHistoryDTO[]> => {
  const now = Date.now();
  const cached = cachedActivity[days];
  if (cached && now - cached.timestamp < ACTIVITY_CACHE_TTL_MS) {
    return cached.data;
  }

  if (activeActivityPromise) {
    return activeActivityPromise;
  }

  activeActivityPromise = axios
    .get<ActivityHistoryDTO[]>('/api/activity/history', {
      params: { days },
      withCredentials: true,
    })
    .then((res) => {
      cachedActivity[days] = {
        data: res.data,
        timestamp: Date.now(),
      };
      return res.data;
    })
    .finally(() => {
      activeActivityPromise = null;
    });

  return activeActivityPromise;
};
