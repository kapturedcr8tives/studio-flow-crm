import { describe, it, expect, beforeEach, vi } from 'vitest';
import { api, type UserDTO } from '@/lib/api';

describe('profile API', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('me() returns current user', async () => {
    const user: UserDTO = { id: 'u1', email: 'test@example.com', name: 'Test', role: 'user', avatar_url: 'https://x/y.png' };
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ data: user }) } as any);

    const res = await api.me();

    expect(res).toEqual(user);
    expect(global.fetch).toHaveBeenCalledWith('/api/users/me', expect.any(Object));
  });

  it('updateMe() patches fields and returns updated user', async () => {
    const updated: UserDTO = { id: 'u1', email: 'test@example.com', name: 'Updated', role: 'user', avatar_url: 'https://x/new.png' };
    const body = { name: 'Updated', avatar_url: 'https://x/new.png' };
    global.fetch = vi.fn().mockResolvedValue({ ok: true, text: async () => JSON.stringify({ data: updated }) } as any);

    const res = await api.updateMe(body);

    expect(res).toEqual(updated);
    expect(global.fetch).toHaveBeenCalledWith('/api/users/me', expect.objectContaining({
      method: 'PATCH',
      headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(body)
    }));
  });
});
