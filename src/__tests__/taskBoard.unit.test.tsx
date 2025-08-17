import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { TaskBoard } from '@/components/tasks/TaskBoard';
import type { Task } from '@/types';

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

describe('TaskBoard DnD', () => {
  const tasks: Task[] = [
    { id: 'a', title: 'A', status: 'todo', priority: 'low', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  ];

  it('calls onMove when dropping into a column', () => {
    const onMove = vi.fn();
    const { container } = render(<TaskBoard tasks={tasks} onMove={onMove} />);

    const card = screen.getByText('A').closest('div')!;
    const targetColumn = within(container).getByText('In Progress').closest('.h-full')!; // Card root

    const data = createDataTransfer();
    const dragStart = new DragEvent('dragstart', { bubbles: true });
    Object.defineProperty(dragStart, 'dataTransfer', { value: data });
    card.dispatchEvent(dragStart);

    const dragOver = new DragEvent('dragover', { bubbles: true });
    Object.defineProperty(dragOver, 'dataTransfer', { value: data });
    targetColumn.dispatchEvent(dragOver);

    const drop = new DragEvent('drop', { bubbles: true });
    Object.defineProperty(drop, 'dataTransfer', { value: data });
    // Normally TaskBoard sets id in dragStart, mirror here:
    data.setData('text/task-id', 'a');
    targetColumn.dispatchEvent(drop);

    expect(onMove).toHaveBeenCalledWith('a', 'in_progress');
  });
});
