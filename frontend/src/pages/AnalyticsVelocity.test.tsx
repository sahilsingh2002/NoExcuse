import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi, describe, test, expect, beforeEach } from 'vitest';
import { Analytics_page } from './Analytics_page';
import * as goalsLib from '@/lib/goals';
import * as tasksLib from '@/lib/tasks';
import * as activityLib from '@/lib/activity';

vi.mock('@/components/layout/AppLayout', () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

describe('Analytics_page Time Calibration Insight', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renders calibrated velocity insight from fetchExecutionVelocity', async () => {
    vi.spyOn(goalsLib, 'fetchUserGoals').mockResolvedValueOnce([
      {
        id: 1,
        title: 'Crack FAANG',
        description: 'Prep',
        targetDate: '2026-12-31',
        hoursPerDay: 2,
        domain: 'INTERVIEW_PREP',
        status: 'ACTIVE',
        difficultyLevel: 'HARD',
        createdAt: '2026-12-01T00:00:00',
        userId: 1,
        progress: 25,
      },
    ]);
    vi.spyOn(tasksLib, 'fetchStreak').mockResolvedValueOnce({ streakDays: 4 });
    vi.spyOn(activityLib, 'fetchActivityHistory').mockResolvedValueOnce([]);
    vi.spyOn(activityLib, 'fetchExecutionVelocity').mockResolvedValueOnce(1.45);
    vi.spyOn(activityLib, 'fetchTopicMastery').mockResolvedValueOnce([]);

    render(
      <MemoryRouter>
        <Analytics_page />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Time Calibration (1.45x)')).toBeInTheDocument();
    });

    expect(
      screen.getByText(/You average 1\.45x baseline estimates on completed tasks/i)
    ).toBeInTheDocument();
  });

  test('renders topic health tiles', async () => {
    vi.spyOn(goalsLib, 'fetchUserGoals').mockResolvedValueOnce([
      {
        id: 1,
        title: 'Crack FAANG',
        description: 'Prep',
        targetDate: '2026-12-31',
        hoursPerDay: 2,
        domain: 'INTERVIEW_PREP',
        status: 'ACTIVE',
        difficultyLevel: 'HARD',
        createdAt: '2026-12-01T00:00:00',
        userId: 1,
        progress: 25,
      },
    ]);
    vi.spyOn(tasksLib, 'fetchStreak').mockResolvedValueOnce({ streakDays: 4 });
    vi.spyOn(activityLib, 'fetchActivityHistory').mockResolvedValueOnce([]);
    vi.spyOn(activityLib, 'fetchExecutionVelocity').mockResolvedValueOnce(1.0);
    const base = { goalId: 1, goalTitle: 'Crack FAANG', totalFocusMinutes: 30, lastPracticedAt: null };
    vi.spyOn(activityLib, 'fetchTopicMastery').mockResolvedValueOnce([
      { ...base, learningUnitId: 1, title: 'Trees', completedTasks: 1, totalActiveTasks: 4, completionPercentage: 25, daysSinceLastPracticed: 9, health: 'STALE' },
      { ...base, learningUnitId: 2, title: 'Arrays', completedTasks: 4, totalActiveTasks: 4, completionPercentage: 100, daysSinceLastPracticed: 0, health: 'STRONG' },
    ]);

    render(
      <MemoryRouter>
        <Analytics_page />
      </MemoryRouter>
    );

    expect(await screen.findByText('Trees')).toBeInTheDocument();
    expect(screen.getByText('Stale · 9d ago')).toBeInTheDocument();
    expect(screen.getByText('Arrays')).toBeInTheDocument();
    expect(screen.getByText('Strong')).toBeInTheDocument();
    expect(screen.getByText('100%')).toBeInTheDocument();
  });

  test('adds review task from stale tile', async () => {
    vi.spyOn(goalsLib, 'fetchUserGoals').mockResolvedValue([
      {
        id: 1,
        title: 'Crack FAANG',
        description: 'Prep',
        targetDate: '2026-12-31',
        hoursPerDay: 2,
        domain: 'INTERVIEW_PREP',
        status: 'ACTIVE',
        difficultyLevel: 'HARD',
        createdAt: '2026-12-01T00:00:00',
        userId: 1,
        progress: 25,
      },
    ]);
    vi.spyOn(tasksLib, 'fetchStreak').mockResolvedValue({ streakDays: 4 });
    vi.spyOn(activityLib, 'fetchActivityHistory').mockResolvedValue([]);
    vi.spyOn(activityLib, 'fetchExecutionVelocity').mockResolvedValue(1.0);
    const base = { goalId: 1, goalTitle: 'Crack FAANG', totalFocusMinutes: 30, lastPracticedAt: null };
    vi.spyOn(activityLib, 'fetchTopicMastery').mockResolvedValue([
      { ...base, learningUnitId: 1, title: 'Trees', completedTasks: 1, totalActiveTasks: 4, completionPercentage: 25, daysSinceLastPracticed: 9, health: 'STALE' },
      { ...base, learningUnitId: 2, title: 'Arrays', completedTasks: 4, totalActiveTasks: 4, completionPercentage: 100, daysSinceLastPracticed: 0, health: 'STRONG' },
    ]);

    vi.spyOn(tasksLib, 'createReviewTask').mockResolvedValue({ title: 'Re-solve: Two Sum' } as any);

    render(
      <MemoryRouter>
        <Analytics_page />
      </MemoryRouter>
    );

    await screen.findByText('Trees');
    fireEvent.click(screen.getByRole('button', { name: 'Review' }));
    await waitFor(() => expect(tasksLib.createReviewTask).toHaveBeenCalledWith(1));
    expect(await screen.findByText('Queued: Re-solve: Two Sum')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Review' })).toHaveLength(1);
  });

  test('renders weak topic tile with review button', async () => {
    vi.spyOn(goalsLib, 'fetchUserGoals').mockResolvedValueOnce([
      {
        id: 1,
        title: 'Crack FAANG',
        description: 'Prep',
        targetDate: '2026-12-31',
        hoursPerDay: 2,
        domain: 'INTERVIEW_PREP',
        status: 'ACTIVE',
        difficultyLevel: 'HARD',
        createdAt: '2026-12-01T00:00:00',
        userId: 1,
        progress: 25,
      },
    ]);
    vi.spyOn(tasksLib, 'fetchStreak').mockResolvedValueOnce({ streakDays: 4 });
    vi.spyOn(activityLib, 'fetchActivityHistory').mockResolvedValueOnce([]);
    vi.spyOn(activityLib, 'fetchExecutionVelocity').mockResolvedValueOnce(1.0);
    vi.spyOn(activityLib, 'fetchTopicMastery').mockResolvedValueOnce([
      { goalId: 1, goalTitle: 'Crack FAANG', totalFocusMinutes: 30, lastPracticedAt: null, learningUnitId: 1, title: 'Trees', completedTasks: 1, totalActiveTasks: 4, completionPercentage: 25, daysSinceLastPracticed: 1, health: 'WEAK' },
    ]);

    render(
      <MemoryRouter>
        <Analytics_page />
      </MemoryRouter>
    );

    expect(await screen.findByText('Weak · recall failed')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Review' })).toBeInTheDocument();
  });
});
