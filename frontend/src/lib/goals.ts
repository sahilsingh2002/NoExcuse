import axios from 'axios';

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
};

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

  return response.data;
};

export const fetchUserGoals = async () => {
  const response = await axios.get<GoalResponseDTO[]>('/api/goals/', {
    withCredentials: true,
  });
  return response.data;
};
