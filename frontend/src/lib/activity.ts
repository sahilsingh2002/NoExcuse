import axios from 'axios';

export interface ActivityHistoryDTO {
  date: string; // ISO date string YYYY-MM-DD
  tasksCompleted: number;
  totalMinutes: number;
}

export interface TopicMasteryDTO {
  learningUnitId: number;
  title: string;
  goalId: number;
  goalTitle: string;
  completedTasks: number;
  totalActiveTasks: number;
  completionPercentage: number;
  totalFocusMinutes: number;
  lastPracticedAt: string | null;
  daysSinceLastPracticed: number | null;
  health: 'NOT_STARTED' | 'ACTIVE' | 'STRONG' | 'STALE' | 'WEAK';
}

// In-flight deduplication and short TTL cache (Ponytail Protocol)
let activeActivityPromise: Promise<ActivityHistoryDTO[]> | null = null;
let cachedActivity: { [days: number]: { data: ActivityHistoryDTO[]; timestamp: number } } = {};
let activeVelocityPromise: Promise<number> | null = null;
let cachedVelocity: { data: number; timestamp: number } | null = null;
let activeTopicsPromise: Promise<TopicMasteryDTO[]> | null = null;
let cachedTopics: { data: TopicMasteryDTO[]; timestamp: number } | null = null;
const ACTIVITY_CACHE_TTL_MS = 2500; // 2.5s cache eliminates React StrictMode duplicate requests

export const invalidateActivityCache = () => {
  cachedActivity = {};
  activeActivityPromise = null;
  cachedVelocity = null;
  activeVelocityPromise = null;
  cachedTopics = null;
  activeTopicsPromise = null;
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

export const fetchExecutionVelocity = async (forceRefresh: boolean = false): Promise<number> => {
  const now = Date.now();
  if (!forceRefresh && cachedVelocity && now - cachedVelocity.timestamp < ACTIVITY_CACHE_TTL_MS) {
    return cachedVelocity.data;
  }

  if (activeVelocityPromise) {
    return activeVelocityPromise;
  }

  activeVelocityPromise = axios
    .get<number>('/api/activity/velocity', {
      withCredentials: true,
    })
    .then((res) => {
      const value = typeof res.data === 'number' && Number.isFinite(res.data) ? res.data : 1.0;
      cachedVelocity = {
        data: value,
        timestamp: Date.now(),
      };
      return value;
    })
    .finally(() => {
      activeVelocityPromise = null;
    });

  return activeVelocityPromise;
};

export const fetchTopicMastery = async (): Promise<TopicMasteryDTO[]> => {
  const now = Date.now();
  if (cachedTopics && now - cachedTopics.timestamp < ACTIVITY_CACHE_TTL_MS) {
    return cachedTopics.data;
  }

  if (activeTopicsPromise) {
    return activeTopicsPromise;
  }

  activeTopicsPromise = axios
    .get<TopicMasteryDTO[]>('/api/activity/topics', {
      withCredentials: true,
    })
    .then((res) => {
      cachedTopics = {
        data: res.data,
        timestamp: Date.now(),
      };
      return res.data;
    })
    .finally(() => {
      activeTopicsPromise = null;
    });

  return activeTopicsPromise;
};
