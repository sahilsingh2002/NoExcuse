import axios from 'axios';
import { TaskResponseDTO } from './tasks';

export type GoalDomainOption = {
  displayName: string;
  description: string;
  imageUrl: string;
  themeColor: string;
};

export type GoalTemplate = {
  id: number;
  title: string;
  description: string;
  domain: string;
  difficultyLevel?: string;
  estimatedDurationDays?: number;
  color?: string;
  iconUrl?: string;
};

export type GoalResponseDTO = {
  id: number;
  title: string;
  description: string;
  customDescription?: string;
  targetDate: string; // ISO date string
  hoursPerDay: number;
  domain: string;
  status: string;
  createdAt: string; // ISO datetime string
  difficultyLevel: string;
  userId: number;
  progress?: number;
  nextTaskId?: number;
  nextTaskTitle?: string;
  nextTaskDurationMinutes?: number;
};

export type GoalPaceStatus = 'ON_TRACK' | 'BEHIND' | 'DEADLINE_AT_RISK';

export interface RebalanceOptions {
  suggestedHoursPerDay: number;
  suggestedExtendedDate: string;
  prunableDrillHours: number;
  prunableTaskCount: number;
  prunableTasks: TaskResponseDTO[];
}

export interface GoalPaceResponseDTO {
  goalId: number;
  status: GoalPaceStatus;
  daysRemaining: number;
  remainingWorkHours: number;
  currentHoursPerDay: number;
  requiredHoursPerDay: number;
  projectedCompletionDate: string;
  pastSkippedDays: number;
  options?: RebalanceOptions | null;
  skippedTasks?: TaskResponseDTO[];
  paceMultiplier?: number;
}

export interface SimulatePaceRequestDTO {
  suggestedHoursPerDay?: number;
  simulatedTargetDate?: string;
  taskIds?: number[];
  taskIdsToRestore?: number[];
}

export interface RebalanceGoalRequestDTO {
  newHoursPerDay?: number;
  newTargetDate?: string;
  taskIdsToSkip?: number[];
  taskIdsToRestore?: number[];
}

export const fetchGoalDomains = async () => {
  console.log("Fetching goal domains...");
  const response = await axios.get<GoalDomainOption[]>('/api/goals/domains', {
    withCredentials: true,
  });
  console.log("Fetched goal domains:", response.data);

  return response.data;
};

export const fetchGoalTemplatesByDomain = async (domain: string) => {
  const response = await axios.get<GoalTemplate[]>(`/api/goals/${domain}`, {
    params: { domain },
    withCredentials: true,
  });

  return response.data;
};

export const createGoalFromTemplate = async (goalTemplateId: number, targetDate: string, hoursPerDay: number, customDescription: string) => {
  const response = await axios.post('/api/goals/create', {
    goalTemplateId,
    targetDate,
    hoursPerDay,
    customDescription,
  }, {
    withCredentials: true,
  });

  invalidateGoalsCache();
  return response.data;
};

export const createCustomGoal = async (payload: {
  title: string;
  description: string;
  customDescription: string;
  domain: string;
  targetDate: string;
  hoursPerDay: number;
}) => {
  const response = await axios.post('/api/goals/create/custom', payload, {
    withCredentials: true,
  });

  invalidateGoalsCache();
  return response.data;
};

// In-flight deduplication and short TTL cache
let activeGoalsPromise: Promise<GoalResponseDTO[]> | null = null;
let cachedGoals: GoalResponseDTO[] | null = null;
let lastGoalsFetchTime = 0;
const GOALS_CACHE_TTL_MS = 2500; // 2.5s cache eliminates React StrictMode duplicates and page switch spam

export const invalidateGoalsCache = () => {
  cachedGoals = null;
  lastGoalsFetchTime = 0;
  activeGoalsPromise = null;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('goals-updated'));
  }
};

export const fetchUserGoals = async (forceRefresh: boolean = false): Promise<GoalResponseDTO[]> => {
  const now = Date.now();
  if (!forceRefresh && cachedGoals && now - lastGoalsFetchTime < GOALS_CACHE_TTL_MS) {
    return cachedGoals;
  }

  if (activeGoalsPromise) {
    return activeGoalsPromise;
  }

  activeGoalsPromise = axios.get<GoalResponseDTO[]>('/api/goals/', {
    withCredentials: true,
  })
    .then((res) => {
      cachedGoals = res.data;
      lastGoalsFetchTime = Date.now();
      return res.data;
    })
    .finally(() => {
      activeGoalsPromise = null;
    });

  return activeGoalsPromise;
};

export const fetchGoalPace = async (goalId: number): Promise<GoalPaceResponseDTO> => {
  const response = await axios.get<GoalPaceResponseDTO>(`/api/goals/${goalId}/pace`, {
    withCredentials: true,
  });
  return response.data;
};

export const simulateGoalPace = async (
  goalId: number,
  request: SimulatePaceRequestDTO
): Promise<GoalPaceResponseDTO> => {
  const response = await axios.post<GoalPaceResponseDTO>(
    `/api/goals/${goalId}/pace/simulate`,
    request,
    {
      withCredentials: true,
    }
  );
  return response.data;
};

export const rebalanceGoal = async (
  goalId: number,
  request: RebalanceGoalRequestDTO
): Promise<GoalPaceResponseDTO> => {
  const response = await axios.post<GoalPaceResponseDTO>(
    `/api/goals/${goalId}/pace/rebalance`,
    request,
    {
      withCredentials: true,
    }
  );
  invalidateGoalsCache();
  return response.data;
};
