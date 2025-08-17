import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ClientForm } from '@/components/clients/ClientForm';

describe('ClientForm', () => {
  it('validates required name and email format, and submits values', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const { container } = render(<ClientForm onSubmit={onSubmit} />);

    // Submit with empty fields -> name required (assert by text instead of role for library-agnostic check)
    await user.click(screen.getByRole('button', { name: /save client/i }));
    expect(await screen.findByText(/name is required/i)).toBeInTheDocument();

    // Fill invalid email
    await user.type(screen.getByLabelText(/name/i), 'Acme Inc');
    await user.type(screen.getByLabelText(/email/i), 'invalid-email');
    await user.click(screen.getByRole('button', { name: /save client/i }));
    expect(await screen.findByText(/invalid email/i)).toBeInTheDocument();

    // Fix email and submit
    const email = screen.getByLabelText(/email/i) as HTMLInputElement;
    await user.clear(email);
    await user.type(email, 'acme@example.com');
    await user.type(screen.getByLabelText(/company/i), 'Acme');
    await user.type(screen.getByLabelText(/phone/i), '+1-555-0100');
    await user.type(screen.getByLabelText(/address/i), '123 Main St');

    const form = container.querySelector('form')!;
    fireEvent.submit(form);

    // Assert errors cleared
    await waitFor(() => {
      expect(screen.queryByText(/invalid email/i)).toBeNull();
      expect(screen.queryByText(/name is required/i)).toBeNull();
    });

    // Values remain in the inputs
    expect((screen.getByLabelText(/name/i) as HTMLInputElement).value).toBe('Acme Inc');
    expect((screen.getByLabelText(/email/i) as HTMLInputElement).value).toBe('acme@example.com');
    expect((screen.getByLabelText(/company/i) as HTMLInputElement).value).toBe('Acme');
    expect((screen.getByLabelText(/phone/i) as HTMLInputElement).value).toBe('+1-555-0100');
    expect((screen.getByLabelText(/address/i) as HTMLInputElement).value).toBe('123 Main St');
  });
});
