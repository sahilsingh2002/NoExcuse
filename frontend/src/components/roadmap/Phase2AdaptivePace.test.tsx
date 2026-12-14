import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi, describe, test, expect, beforeEach } from 'vitest';
import {
  isActiveCurriculumTask,
  isPendingActionableTask,
  TaskResponseDTO,
} from '@/lib/tasks';
import { TaskCard } from '../dashboard/TaskCard';
import { LearningUnitItem } from './LearningUnitItem';
import { RoadmapView } from './RoadmapView';
import { RebalanceModal } from './RebalanceModal';
import * as goalsLib from '@/lib/goals';
import * as roadmapLib from '@/lib/roadmap';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    info: vi.fn(),
    error: vi.fn(),
  },
}));

const makeTask = (overrides: Partial<TaskResponseDTO> = {}): TaskResponseDTO => ({
  id: 1,
  title: 'Solve Two Sum',
  description: 'Hash map solution',
  orderIndex: 0,
  estimatedDurationMinutes: 30,
  type: 'SOLVE_PROBLEM',
  status: 'TODO',
  learningUnitId: 10,
  ...overrides,
});

describe('Phase 2 Adaptive Pace & Skipped Task Fixes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('task status helpers exclude SKIPPED and CANCELLED from active curriculum', () => {
    expect(isActiveCurriculumTask('TODO')).toBe(true);
    expect(isActiveCurriculumTask('IN_PROGRESS')).toBe(true);
    expect(isActiveCurriculumTask('COMPLETED')).toBe(true);
    expect(isActiveCurriculumTask('SKIPPED')).toBe(false);
    expect(isActiveCurriculumTask('CANCELLED')).toBe(false);

    expect(isPendingActionableTask('TODO')).toBe(true);
    expect(isPendingActionableTask('IN_PROGRESS')).toBe(true);
    expect(isPendingActionableTask('COMPLETED')).toBe(false);
    expect(isPendingActionableTask('SKIPPED')).toBe(false);
    expect(isPendingActionableTask('CANCELLED')).toBe(false);
  });

  test('TaskCard renders SKIPPED state with Restore button and hides focus timer', async () => {
    const onStatusChange = vi.fn().mockResolvedValue(undefined);
    const skippedTask = makeTask({ id: 42, title: 'Optional Drill', status: 'SKIPPED' });

    render(
      <MemoryRouter>
        <TaskCard task={skippedTask} onStatusChange={onStatusChange} />
      </MemoryRouter>
    );

    expect(screen.getByText('Skipped')).toBeInTheDocument();
    expect(screen.queryByTitle('Start focus timer for this task')).not.toBeInTheDocument();

    const restoreBtn = screen.getByRole('button', { name: /restore/i });
    fireEvent.click(restoreBtn);

    await waitFor(() => {
      expect(onStatusChange).toHaveBeenCalledWith(42, 'TODO', undefined);
    });
  });

  test('LearningUnitItem excludes SKIPPED tasks from completion denominator', () => {
    const unit: roadmapLib.LearningUnitResponseDTO = {
      id: 10,
      title: 'Arrays & Hashing',
      description: 'Core problems',
      orderIndex: 0,
      isCompleted: false,
      tasks: [
        makeTask({ id: 1, status: 'COMPLETED', estimatedDurationMinutes: 30 }),
        makeTask({ id: 2, status: 'TODO', estimatedDurationMinutes: 30 }),
        makeTask({ id: 3, status: 'SKIPPED', estimatedDurationMinutes: 60 }),
      ],
    };

    render(
      <MemoryRouter>
        <LearningUnitItem unit={unit} index={0} onTaskStatusChange={vi.fn()} />
      </MemoryRouter>
    );

    expect(screen.getByText(/1\/2 Done \(50%\)/)).toBeInTheDocument();
    expect(screen.getByText(/1 Skipped/)).toBeInTheDocument();
    expect(screen.getByText('~1 hrs')).toBeInTheDocument();
  });

  test('RoadmapView excludes SKIPPED tasks from progress and picks active TODO as Up Next', async () => {
    const skippedFirst = makeTask({ id: 101, title: 'Skipped First Task', status: 'SKIPPED' });
    const completedSecond = makeTask({ id: 102, title: 'Done Second Task', status: 'COMPLETED' });
    const todoThird = makeTask({ id: 103, title: 'Next Active Task', status: 'TODO' });

    vi.spyOn(roadmapLib, 'fetchRoadmapByGoalId').mockResolvedValueOnce({
      id: 1,
      goalId: 7,
      units: [
        {
          id: 10,
          title: 'Unit 1',
          description: 'Desc',
          orderIndex: 0,
          isCompleted: false,
          tasks: [skippedFirst, completedSecond, todoThird],
        },
      ],
    });

    vi.spyOn(goalsLib, 'fetchGoalPace').mockResolvedValueOnce({
      goalId: 7,
      status: 'ON_TRACK',
      daysRemaining: 10,
      remainingWorkHours: 0.5,
      currentHoursPerDay: 2,
      requiredHoursPerDay: 0.05,
      projectedCompletionDate: '2026-12-10',
      pastSkippedDays: 0,
      options: null,
      skippedTasks: [skippedFirst],
      paceMultiplier: 1.5,
    });

    render(
      <MemoryRouter>
        <RoadmapView goalId={7} goalTitle="Crack FAANG" goalDomain="INTERVIEW_PREP" />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getAllByText('50%')).toHaveLength(2);
    });

    expect(screen.getByText('1/2')).toBeInTheDocument();
    expect(screen.getByText(/1 Core Topics • 2 Active Tasks • 1 Skipped/)).toBeInTheDocument();
    expect(screen.getByText(/On Track • 1 Skipped/)).toBeInTheDocument();
    const upNextBadge = screen.getByText('Up Next');
    expect(upNextBadge.closest('div')?.parentElement).toHaveTextContent('Next Active Task');
    expect(screen.getByText('1.5x pace')).toBeInTheDocument();
  });

  test('RebalanceModal uses integer step slider, shows pastSkippedDays, and submits taskIdsToRestore', async () => {
    const skippedTask = makeTask({ id: 55, title: 'Skipped Practice Drill', status: 'SKIPPED', estimatedDurationMinutes: 60 });
    const prunableTask = makeTask({ id: 56, title: 'Extra Drill', status: 'TODO', estimatedDurationMinutes: 60 });

    const initialPace: goalsLib.GoalPaceResponseDTO = {
      goalId: 7,
      status: 'BEHIND',
      daysRemaining: 5,
      remainingWorkHours: 12,
      currentHoursPerDay: 2,
      requiredHoursPerDay: 2.4,
      projectedCompletionDate: '2099-01-15',
      pastSkippedDays: 3,
      paceMultiplier: 1.35,
      options: {
        suggestedHoursPerDay: 3,
        suggestedExtendedDate: '2099-01-15',
        prunableDrillHours: 1,
        prunableTaskCount: 1,
        prunableTasks: [prunableTask],
      },
      skippedTasks: [skippedTask],
    };

    const simulateSpy = vi.spyOn(goalsLib, 'simulateGoalPace').mockResolvedValue(initialPace);
    const rebalanceSpy = vi.spyOn(goalsLib, 'rebalanceGoal').mockResolvedValue({
      ...initialPace,
      status: 'ON_TRACK',
      skippedTasks: [],
    });

    render(
      <RebalanceModal
        goalId={7}
        initialPace={initialPace}
        currentTargetDate="2099-01-10"
        isOpen={true}
        onClose={vi.fn()}
        onRebalanced={vi.fn()}
      />
    );

    const slider = screen.getByRole('slider');
    expect(slider).toHaveAttribute('step', '1');
    expect(screen.getByText(/3 inactive days since start/i)).toBeInTheDocument();
    expect(screen.getByText(/Calibrated at 1.35x pace/i)).toBeInTheDocument();

    // Select skipped task to restore
    fireEvent.click(screen.getByText('Skipped Practice Drill'));

    // Wait for debounced simulation to fire with taskIdsToRestore
    await waitFor(() => {
      expect(simulateSpy).toHaveBeenCalledWith(
        7,
        expect.objectContaining({
          suggestedHoursPerDay: 2,
          taskIds: [56],
          taskIdsToRestore: [55],
        })
      );
    });

    // Submit rebalance
    fireEvent.click(screen.getByRole('button', { name: /Apply Rebalance & Save Plan/i }));

    await waitFor(() => {
      expect(rebalanceSpy).toHaveBeenCalledWith(
        7,
        expect.objectContaining({
          newHoursPerDay: 2,
          newTargetDate: '2099-01-15',
          taskIdsToSkip: [56],
          taskIdsToRestore: [55],
        })
      );
    });
  });
});
