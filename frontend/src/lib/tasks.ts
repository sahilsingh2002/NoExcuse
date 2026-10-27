import axios from 'axios';

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'COMPLETED' | 'SKIPPED';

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
}

/**
 * Update the status of an existing task (e.g. mark COMPLETED or IN_PROGRESS)
 */
export const updateTaskStatus = async (
  taskId: number,
  status: TaskStatus
): Promise<TaskResponseDTO> => {
  const response = await axios.patch<TaskResponseDTO>(
    `/api/tasks/${taskId}/status`,
    { status },
    { withCredentials: true }
  );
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
