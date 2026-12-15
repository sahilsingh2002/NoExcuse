import { describe, test, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { TaskCard } from './TaskCard';
import type { TaskResponseDTO } from '@/lib/tasks';

const makeTask = (type: TaskResponseDTO['type']): TaskResponseDTO =>
  ({ id: 5, title: 'Re-solve: Two Sum', type, status: 'TODO', estimatedDurationMinutes: 30 } as TaskResponseDTO);

describe('TaskCard recall prompt', () => {
  test('REVIEW task asks recall result before completing', async () => {
    const onStatusChange = vi.fn();
    render(<MemoryRouter><TaskCard task={makeTask('REVIEW')} onStatusChange={onStatusChange} /></MemoryRouter>);

    fireEvent.click(screen.getByLabelText('Mark task as completed'));
    expect(onStatusChange).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Solved clean' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Needed help' }));
    await waitFor(() => expect(onStatusChange).toHaveBeenCalledWith(5, 'COMPLETED', false));
  });

  test('non-REVIEW task completes directly', async () => {
    const onStatusChange = vi.fn();
    render(<MemoryRouter><TaskCard task={makeTask('SOLVE_PROBLEM')} onStatusChange={onStatusChange} /></MemoryRouter>);

    fireEvent.click(screen.getByLabelText('Mark task as completed'));
    await waitFor(() => expect(onStatusChange).toHaveBeenCalledWith(5, 'COMPLETED', undefined));
  });
});
