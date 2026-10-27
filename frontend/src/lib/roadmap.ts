import axios from 'axios';
import { TaskResponseDTO, TaskRequestDTO, DEMO_TASKS } from './tasks';

export interface LearningUnitResponseDTO {
  id: number;
  title: string;
  description?: string;
  orderIndex: number;
  isCompleted: boolean;
  tasks: TaskResponseDTO[];
}

export interface RoadmapResponseDTO {
  id: number;
  goalId: number;
  units: LearningUnitResponseDTO[];
}

export interface LearningUnitInput {
  title: string;
  description: string;
  estimatedHours: number;
  targetDays: number;
  tasks?: TaskRequestDTO[];
}

export interface CreateRoadmapRequestDTO {
  topics: LearningUnitInput[];
}

/**
 * Fetch the complete roadmap with nested units and tasks for a goal
 */
export const fetchRoadmapByGoalId = async (goalId: number): Promise<RoadmapResponseDTO | null> => {
  try {
    const response = await axios.get<RoadmapResponseDTO>(
      `/api/goals/${goalId}/roadmap`,
      { withCredentials: true }
    );
    return response.data;
  } catch (error: any) {
    if (error?.response?.status === 400 || error?.response?.status === 404) {
      // No roadmap exists for this goal yet
      return null;
    }
    throw error;
  }
};

/**
 * Create a new roadmap for a goal with nested learning units and tasks
 */
export const createRoadmapForGoal = async (
  goalId: number,
  request: CreateRoadmapRequestDTO
): Promise<RoadmapResponseDTO> => {
  const response = await axios.post<RoadmapResponseDTO>(
    `/api/goals/${goalId}/roadmap`,
    request,
    { withCredentials: true }
  );
  return response.data;
};

/**
 * Fallback / starter roadmap generator for 1-click bootstrap
 */
export const getCuratedStarterRoadmap = (domain?: string, goalTitle?: string): CreateRoadmapRequestDTO => {
  const normalizedDomain = domain?.toUpperCase() || '';

  if (normalizedDomain.includes('INTERVIEW') || goalTitle?.toLowerCase().includes('interview') || goalTitle?.toLowerCase().includes('java')) {
    return {
      topics: [
        {
          title: "Arrays & Hashing Foundations",
          description: "Core lookup patterns, frequency hashing, and prefix sums.",
          estimatedHours: 6.0,
          targetDays: 5,
          tasks: [
            {
              title: "Two Sum - Hash Table Approach",
              description: "Solve in O(n) time using complement hash lookup.",
              estimatedDurationMinutes: 30,
              externalUrl: "https://leetcode.com/problems/two-sum/",
              type: "SOLVE_PROBLEM",
              status: "TODO"
            },
            {
              title: "Read: Internal Architecture of HashMap",
              description: "Understand bucket indexing, collision resolution, and treeification.",
              estimatedDurationMinutes: 20,
              externalUrl: "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html",
              type: "READ",
              status: "TODO"
            },
            {
              title: "Valid Anagram - Frequency Count",
              description: "Array count vs Map frequency comparison.",
              estimatedDurationMinutes: 25,
              externalUrl: "https://leetcode.com/problems/valid-anagram/",
              type: "SOLVE_PROBLEM",
              status: "TODO"
            },
            {
              title: "Group Anagrams - Sorted Key Strategy",
              description: "String sorting vs 26-element character tuple keys.",
              estimatedDurationMinutes: 35,
              externalUrl: "https://leetcode.com/problems/group-anagrams/",
              type: "SOLVE_PROBLEM",
              status: "TODO"
            }
          ]
        },
        {
          title: "Two Pointers & Sliding Window",
          description: "Master interval scans, subarray boundaries, and sorted pair searches.",
          estimatedHours: 5.0,
          targetDays: 4,
          tasks: [
            {
              title: "Valid Palindrome",
              description: "Inward two-pointer traversal skipping non-alphanumeric chars.",
              estimatedDurationMinutes: 25,
              externalUrl: "https://leetcode.com/problems/valid-palindrome/",
              type: "SOLVE_PROBLEM",
              status: "TODO"
            },
            {
              title: "Two Sum II - Input Array Is Sorted",
              description: "Shrinking search window with left and right pointers.",
              estimatedDurationMinutes: 30,
              externalUrl: "https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/",
              type: "SOLVE_PROBLEM",
              status: "TODO"
            },
            {
              title: "Best Time to Buy and Sell Stock",
              description: "One-pass sliding window tracking minimum buy price.",
              estimatedDurationMinutes: 25,
              externalUrl: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock/",
              type: "SOLVE_PROBLEM",
              status: "TODO"
            },
            {
              title: "Longest Substring Without Repeating Characters",
              description: "Dynamic sliding window with hash map storing character indices.",
              estimatedDurationMinutes: 45,
              externalUrl: "https://leetcode.com/problems/longest-substring-without-repeating-characters/",
              type: "SOLVE_PROBLEM",
              status: "TODO"
            }
          ]
        },
        {
          title: "Fast & Slow Pointers (Linked Lists)",
          description: "Cycle detection, midpoints, and reversal techniques.",
          estimatedHours: 4.0,
          targetDays: 3,
          tasks: [
            {
              title: "Reverse Linked List",
              description: "Iterative pointer redirection with prev, curr, and next.",
              estimatedDurationMinutes: 20,
              externalUrl: "https://leetcode.com/problems/reverse-linked-list/",
              type: "SOLVE_PROBLEM",
              status: "TODO"
            },
            {
              title: "Linked List Cycle - Floyd's Algorithm",
              description: "Tortoise and hare two-pointer cycle detection.",
              estimatedDurationMinutes: 25,
              externalUrl: "https://leetcode.com/problems/linked-list-cycle/",
              type: "SOLVE_PROBLEM",
              status: "TODO"
            }
          ]
        }
      ]
    };
  }

  // Default Full-stack / Technology curriculum
  return {
    topics: [
      {
        title: "Core Architecture & Design Patterns",
        description: "Foundational mental models, component lifecycles, and state management.",
        estimatedHours: 4.0,
        targetDays: 3,
        tasks: [
          {
            title: "Read Official Documentation & Getting Started",
            description: "Review core architecture docs and directory structures.",
            estimatedDurationMinutes: 30,
            type: "READ",
            status: "TODO"
          },
          {
            title: "Hands-on Starter Project Drill",
            description: "Implement a baseline scaffold and verify test suite.",
            estimatedDurationMinutes: 45,
            type: "PRACTICE_SET",
            status: "TODO"
          }
        ]
      },
      {
        title: "Deep Dive: Performance & Optimization",
        description: "Memory profiling, caching strategies, and concurrency bottlenecks.",
        estimatedHours: 6.0,
        targetDays: 4,
        tasks: [
          {
            title: "Watch Architecture Deep-Dive Tech Talk",
            description: "Internal engine mechanics and runtime optimizations.",
            estimatedDurationMinutes: 40,
            type: "WATCH",
            status: "TODO"
          },
          {
            title: "Benchmark & Code Review Drill",
            description: "Identify and resolve memory leaks or redundant computations.",
            estimatedDurationMinutes: 50,
            type: "REVIEW",
            status: "TODO"
          }
        ]
      }
    ]
  };
};

/**
 * Rich offline/demo roadmap for mock exploration
 */
export const DEMO_ROADMAP: RoadmapResponseDTO = {
  id: 1,
  goalId: 1,
  units: [
    {
      id: 1,
      title: "Arrays & Hashing Foundations",
      description: "Core lookup patterns, frequency hashing, and collision resolution.",
      orderIndex: 0,
      isCompleted: false,
      tasks: DEMO_TASKS,
    },
    {
      id: 2,
      title: "Two Pointers & Sliding Window",
      description: "Master interval scans, subarray boundaries, and sorted pair searches.",
      orderIndex: 1,
      isCompleted: false,
      tasks: [
        {
          id: 201,
          title: "Valid Palindrome",
          description: "Inward two-pointer traversal skipping non-alphanumeric chars.",
          estimatedDurationMinutes: 25,
          externalUrl: "https://leetcode.com/problems/valid-palindrome/",
          type: "SOLVE_PROBLEM",
          status: "TODO",
          orderIndex: 0,
          learningUnitId: 2,
        },
        {
          id: 202,
          title: "Best Time to Buy and Sell Stock",
          description: "One-pass sliding window tracking minimum buy price.",
          estimatedDurationMinutes: 25,
          externalUrl: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock/",
          type: "SOLVE_PROBLEM",
          status: "TODO",
          orderIndex: 1,
          learningUnitId: 2,
        },
      ],
    },
    {
      id: 3,
      title: "Linked Lists & Pointer Manipulation",
      description: "Cycle detection, reversal techniques, and dummy head nodes.",
      orderIndex: 2,
      isCompleted: false,
      tasks: [
        {
          id: 301,
          title: "Reverse Linked List",
          description: "Iterative pointer redirection with prev, curr, and next.",
          estimatedDurationMinutes: 20,
          externalUrl: "https://leetcode.com/problems/reverse-linked-list/",
          type: "SOLVE_PROBLEM",
          status: "TODO",
          orderIndex: 0,
          learningUnitId: 3,
        },
      ],
    },
  ],
};
