import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NewTaskDialog } from '@/components/tasks/NewTaskDialog';

describe('NewTaskDialog', () => {
  it('creates a task with minimal fields', async () => {
    const onCreate = vi.fn();
    render(<NewTaskDialog onCreate={onCreate} />);

    const user = userEvent.setup();

    // Open dialog
    await user.click(screen.getByRole('button', { name: /new task/i }));

    // Fill fields
    await user.type(screen.getByPlaceholderText(/title/i), 'Test Task');
    await user.type(screen.getByPlaceholderText(/description/i), 'Desc');

    // Submit
    await user.click(screen.getByRole('button', { name: /create/i }));

    expect(onCreate).toHaveBeenCalledTimes(1);
    const payload = onCreate.mock.calls[0][0];
    expect(payload.title).toBe('Test Task');
    expect(payload.priority).toBe('medium');
    expect(payload.status).toBe('todo');
  });
});
