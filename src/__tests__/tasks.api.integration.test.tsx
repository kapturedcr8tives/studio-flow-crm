import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('@/api/tasks', async () => {
  return {
    TasksAPI: {
      list: vi.fn().mockResolvedValue([]),
      create: vi.fn().mockImplementation(async (input) => ({ id: 'srv1', createdAt: '2025-01-01', updatedAt: '2025-01-01', ...input })),
      update: vi.fn().mockResolvedValue(undefined),
      get: vi.fn().mockResolvedValue({ id: 'srv1', title: 'T', status: 'todo', createdAt: '2025-01-01', updatedAt: '2025-01-01' }),
      remove: vi.fn().mockResolvedValue(undefined),
    },
  };
});

import { TasksAPI } from '@/api/tasks';
import TasksPage from '@/pages/Tasks';

describe('Tasks page API integration (frontend)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads tasks on mount and creates task via API with optimistic UI', async () => {
    const user = userEvent.setup();
    (TasksAPI.list as any).mockResolvedValueOnce([]);

    render(<TasksPage />);

    // New task dialog flow
    await user.click(screen.getByRole('button', { name: /new task/i }));
    await user.type(screen.getByPlaceholderText(/title/i), 'My Task');
    await user.click(screen.getByRole('button', { name: /^create$/i }));

    // Optimistic card appears
    expect(await screen.findByText('My Task')).toBeInTheDocument();

    // Ensure API called
    await waitFor(() => {
      expect(TasksAPI.create).toHaveBeenCalled();
    });
  });

  it('moves task between columns and persists via API', async () => {
    const user = userEvent.setup();
    const task = { id: 'a1', title: 'Drag Me', status: 'todo', createdAt: '2025-01-01', updatedAt: '2025-01-01' };
    (TasksAPI.list as any).mockResolvedValueOnce([task]);

    const { container } = render(<TasksPage />);

    // Switch to board view
    await user.click(screen.getByRole('tab', { name: /board/i }));

    // Simulate DnD via custom events in jsdom with DataTransfer polyfill
    function createDataTransfer() {
      const store: Record<string, string> = {};
      return {
        setData: (key: string, value: string) => { store[key] = value; },
        getData: (key: string) => store[key],
        clearData: () => { Object.keys(store).forEach(k => delete store[k]); },
        dropEffect: 'move',
        effectAllowed: 'all',
        files: [] as any,
        items: [] as any,
        types: [] as any,
      } as DataTransfer;
    }

    const cardTitle = await screen.findByText('Drag Me');
    const card = cardTitle.closest('div')!;
    const targetColumn = within(container).getByText('In Progress').closest('.h-full')!;

    const data = createDataTransfer();
    const dragStart = new DragEvent('dragstart', { bubbles: true });
    Object.defineProperty(dragStart, 'dataTransfer', { value: data });
    card.dispatchEvent(dragStart);

    const dragOver = new DragEvent('dragover', { bubbles: true });
    Object.defineProperty(dragOver, 'dataTransfer', { value: data });
    targetColumn.dispatchEvent(dragOver);

    const drop = new DragEvent('drop', { bubbles: true });
    Object.defineProperty(drop, 'dataTransfer', { value: data });
    data.setData('text/task-id', 'a1');
    targetColumn.dispatchEvent(drop);

    // API should be called with status update
    await waitFor(() => {
      expect(TasksAPI.update).toHaveBeenCalledWith('a1', { status: 'in_progress' });
    });
  });
});
