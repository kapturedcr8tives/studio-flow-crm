import { describe, it, expect, beforeEach } from 'vitest';
import React from 'react';
import { renderHook, act } from '@testing-library/react';
import { DataProvider } from '@/lib/store';
import { DataContext } from '@/lib/data-context';

function renderProvider() {
  const wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <DataProvider>{children}</DataProvider>
  );
  return renderHook(() => React.useContext(DataContext), { wrapper });
}

describe('DataProvider CRUD', () => {
  beforeEach(() => {
    // nothing
  });

  it('adds a client', () => {
    const { result } = renderProvider();
    let id = '';
    act(() => { id = result.current!.addClient({ name: 'Acme', email: 'a@a.com', company: 'Acme', phone: '123', address: 'Addr', status: 'active', notes: '', tags: [] }).id; });
    expect(result.current!.clients.find(c => c.id === id)?.name).toBe('Acme');
  });

  it('creates a project and links to client', () => {
    const { result } = renderProvider();
    let clientId = '';
    act(() => { clientId = result.current!.addClient({ name: 'C', email: 'c@c.com', company: 'Co', phone: '1', address: 'A', status: 'active', notes: '', tags: [] }).id; });
    let projectId = '';
    act(() => { projectId = result.current!.addProject({ name: 'P', clientId, client: 'C', status: 'draft', budget: 1000, deadline: '2025-09-30', startDate: '2025-09-01', priority: 'medium', tags: [], teamMembers: [] }).id; });
    expect(result.current!.projects.find(p => p.id === projectId)?.clientId).toBe(clientId);
  });

  it('creates invoice and updates client revenue when paid', () => {
    const { result } = renderProvider();
    let clientId = '';
    act(() => { clientId = result.current!.addClient({ name: 'X', email: 'x@x.com', company: 'X', phone: '1', address: 'A', status: 'active', notes: '', tags: [] }).id; });
    act(() => { result.current!.addInvoice({ clientId, client: 'X', amount: 100, tax: 0, status: 'paid', dueDate: '2025-09-30', invoiceNumber: 'INV-1', items: [] }); });
    expect(result.current!.clients.find(c => c.id === clientId)?.totalRevenue).toBeGreaterThanOrEqual(100);
  });
});
