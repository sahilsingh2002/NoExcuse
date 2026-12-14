import axios from 'axios';
import { invalidateActivityCache } from './activity';

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'COMPLETED' | 'SKIPPED' | 'CANCELLED';

export const isActiveCurriculumTask = (status: TaskStatus): boolean =>
  status !== 'SKIPPED' && status !== 'CANCELLED';

export const isPendingActionableTask = (status: TaskStatus): boolean =>
  status === 'TODO' || status === 'IN_PROGRESS';

export type TaskType = 
  | 'SOLVE_PROBLEM' 
  | 'READ' 
  | 'WATCH' 
  | 'PRACTICE_SET' 
  | 'REVIEW';

export interface TaskResponseDTO {
  id: number;
  title: string;
  description?: string;
  externalUrl?: string;
  orderIndex: number;
  estimatedDurationMinutes: number;
  type: TaskType;
  status: TaskStatus;
  learningUnitId: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface TaskRequestDTO {
  title: string;
  description?: string;
  status?: TaskStatus;
  estimatedDurationMinutes: number;
  externalUrl?: string;
  type: TaskType;
}

export interface UpdateTaskStatusDTO {
  status: TaskStatus;
  duration?: number;
}

export interface UpdateTaskRequestDTO {
  title?: string;
  description?: string;
  status?: TaskStatus;
  estimatedDurationMinutes?: number;
  externalUrl?: string;
  type?: TaskType;
}

export interface MyDayTaskResponseDTO extends TaskResponseDTO {
  learningUnitTitle?: string;
  goalId: number;
  goalTitle: string;
  goalDomain?: string;
  completedAt?: string;
}

export interface StreakResponseDTO {
  streakDays: number;
}

// In-flight deduplication and short TTL cache for streak
let activeStreakPromise: Promise<StreakResponseDTO> | null = null;
let cachedStreak: StreakResponseDTO | null = null;
let lastStreakFetchTime = 0;
const STREAK_CACHE_TTL_MS = 2500;

export const invalidateStreakCache = () => {
  cachedStreak = null;
  lastStreakFetchTime = 0;
  activeStreakPromise = null;
};

/**
 * Fetch the current user's task completion streak
 */
export const fetchStreak = async (forceRefresh: boolean = false): Promise<StreakResponseDTO> => {
  const now = Date.now();
  if (!forceRefresh && cachedStreak && now - lastStreakFetchTime < STREAK_CACHE_TTL_MS) {
    return cachedStreak;
  }

  if (activeStreakPromise) {
    return activeStreakPromise;
  }

  activeStreakPromise = axios.get<StreakResponseDTO>('/api/tasks/streak', {
    withCredentials: true,
  })
    .then((res) => {
      cachedStreak = res.data;
      lastStreakFetchTime = Date.now();
      return res.data;
    })
    .finally(() => {
      activeStreakPromise = null;
    });

  return activeStreakPromise;
};

/**
 * Fetch prioritized daily tasks with goal metadata in a single call
 */
export const fetchMyDayTasks = async (
  page: number = 1,
  per: number = 30
): Promise<MyDayTaskResponseDTO[]> => {
  const response = await axios.get<MyDayTaskResponseDTO[]>('/api/tasks', {
    params: { page, per },
    withCredentials: true,
  });
  return response.data;
};

/**
 * Update an existing task (full or partial update)
 */
export const updateTask = async (
  taskId: number,
  taskData: UpdateTaskRequestDTO
): Promise<TaskResponseDTO> => {
  const response = await axios.put<TaskResponseDTO>(
    `/api/tasks/${taskId}`,
    taskData,
    { withCredentials: true }
  );
  return response.data;
};

/**
 * Delete a task
 */
export const deleteTask = async (taskId: number): Promise<void> => {
  await axios.delete(`/api/tasks/${taskId}`, {
    withCredentials: true,
  });
};

/**
 * Update the status of an existing task (e.g. mark COMPLETED or IN_PROGRESS)
 * Optionally passes actual focus duration in minutes for activity logging.
 */
export const updateTaskStatus = async (
  taskId: number,
  status: TaskStatus,
  duration?: number,
  recallPassed?: boolean
): Promise<TaskResponseDTO> => {
  const payload: { status: TaskStatus; duration?: number; recallPassed?: boolean } = { status };
  if (typeof duration === 'number' && duration > 0) {
    payload.duration = duration;
  }
  if (typeof recallPassed === 'boolean') {
    payload.recallPassed = recallPassed;
  }
  const response = await axios.patch<TaskResponseDTO>(
    `/api/tasks/${taskId}/status`,
    payload,
    { withCredentials: true }
  );
  invalidateStreakCache();
  invalidateActivityCache();
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('tasks-updated'));
  }
  return response.data;
};

export const startFocusSession = (taskId: number, navigate: (path: string) => void) => {
  const savedTimer = {
    taskId,
    elapsedSeconds: 0,
    isRunning: true,
    lastTimestamp: Date.now(),
  };
  localStorage.setItem('noexcuse_focus_timer', JSON.stringify(savedTimer));
  navigate(`/my-day?focusTask=${taskId}`);
};

export const createReviewTask = async (unitId: number): Promise<TaskResponseDTO> => {
  const response = await axios.post<TaskResponseDTO>(
    `/api/learning-units/${unitId}/review`,
    null,
    { withCredentials: true }
  );
  invalidateActivityCache();
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('tasks-updated'));
  }
  return response.data;
};

/**
 * Create a new task under a specific learning unit
 */
export const createTask = async (
  unitId: number,
  taskData: TaskRequestDTO
): Promise<TaskResponseDTO> => {
  const response = await axios.post<TaskResponseDTO>(
    `/api/learning-units/${unitId}/tasks`,
    taskData,
    { withCredentials: true }
  );
  return response.data;
};

/**
 * High-quality fallback/demo tasks for offline or mock mode
 */
export const DEMO_TASKS: TaskResponseDTO[] = [
  {
    id: 101,
    title: "Two Sum - Hash Table Approach",
    description: "Solve in O(n) time using a complement lookup map.",
    estimatedDurationMinutes: 30,
    externalUrl: "https://leetcode.com/problems/two-sum/",
    type: "SOLVE_PROBLEM",
    status: "TODO",
    orderIndex: 0,
    learningUnitId: 1,
  },
  {
    id: 102,
    title: "Read: Internal Architecture of HashMap",
    description: "Understand bucket indexing, collision resolution, and treeification.",
    estimatedDurationMinutes: 20,
    externalUrl: "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html",
    type: "READ",
    status: "IN_PROGRESS",
    orderIndex: 1,
    learningUnitId: 1,
  },
  {
    id: 103,
    title: "Valid Anagram - Frequency Count",
    description: "Array count vs Map frequency comparison.",
    estimatedDurationMinutes: 25,
    externalUrl: "https://leetcode.com/problems/valid-anagram/",
    type: "SOLVE_PROBLEM",
    status: "COMPLETED",
    orderIndex: 2,
    learningUnitId: 1,
  },
  {
    id: 104,
    title: "Group Anagrams - Categorize by Sorted Key",
    description: "Sorting vs count-tuple key strategies.",
    estimatedDurationMinutes: 40,
    externalUrl: "https://leetcode.com/problems/group-anagrams/",
    type: "SOLVE_PROBLEM",
    status: "TODO",
    orderIndex: 3,
    learningUnitId: 1,
  },
];
