import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Reports from '@/pages/Reports';

// jsdom doesn't implement createObjectURL; provide a stub
URL.createObjectURL = vi.fn(() => 'blob:export-url');
URL.revokeObjectURL = vi.fn();

describe('Reports CSV export', () => {
  it('creates a CSV download with expected filename', async () => {
    const user = userEvent.setup();

    // Spy on anchor creation
    const createElementSpy = vi.spyOn(document, 'createElement');
    // Render
    render(<Reports />);

    // Click export
    await user.click(screen.getByRole('button', { name: /export revenue csv/i }));

    // Verify anchor usage
    expect(createElementSpy).toHaveBeenCalledWith('a');
    const calls = createElementSpy.mock.results;
    // Find the last created anchor and check its properties
    const aEl = calls.find((c) => c.value && (c.value as HTMLAnchorElement).tagName === 'A')?.value as HTMLAnchorElement | undefined;
    expect(aEl).toBeTruthy();
    if (aEl) {
      expect(aEl.download).toMatch(/revenue_\d{4}-\d{2}_to_\d{4}-\d{2}\.csv/);
      expect(aEl.href).toBe('blob:export-url');
    }
  });
});
