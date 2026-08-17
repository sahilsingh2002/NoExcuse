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

export const fetchGoalDomains = async () => {
  const response = await axios.get<GoalDomainOption[]>('/api/goals/domains', {
    withCredentials: true,
  });

  return response.data;
};

export const fetchGoalTemplatesByDomain = async (domain: string) => {
  const response = await axios.get<GoalTemplate[]>(`/api/goals/${domain}`, {
    params: { domain },
    withCredentials: true,
  });

  return response.data;
};

export const createGoalFromTemplate = async (goalTemplateId: number, targetDate: string, hoursPerDay: number) => {
  const response = await axios.post('/api/goals/create', {
    goalTemplateId,
    targetDate,
    hoursPerDay,
  }, {
    withCredentials: true,
  });

  return response.data;
};

export const createCustomGoal = async (payload: {
  title: string;
  description: string;
  domain: string;
  targetDate: string;
  hoursPerDay: number;
}) => {
  const response = await axios.post('/api/goals/create/custom', payload, {
    withCredentials: true,
  });

  return response.data;
};
