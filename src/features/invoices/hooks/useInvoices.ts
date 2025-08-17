import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { invoicesApi } from '../api';
import type { Invoice } from '../types';

export function useInvoices() {
  const qc = useQueryClient();
  const list = useQuery({ queryKey: ['invoices'], queryFn: async () => {
    const r = await invoicesApi.list();
    const isWrapped = (val: unknown): val is { data: Invoice[] } =>
      typeof val === 'object' && val !== null && 'data' in val;
    return isWrapped(r) ? r.data : (r as Invoice[]);
  }});
  const create = useMutation({ mutationFn: (payload: Partial<Invoice>) => invoicesApi.create(payload), onSuccess: () => qc.invalidateQueries({ queryKey: ['invoices'] }) });
  const update = useMutation({ mutationFn: ({ id, ...payload }: { id: string } & Partial<Invoice>) => invoicesApi.update(id, payload), onSuccess: () => qc.invalidateQueries({ queryKey: ['invoices'] }) });
  const remove = useMutation({ mutationFn: (id: string) => invoicesApi.remove(id), onSuccess: () => qc.invalidateQueries({ queryKey: ['invoices'] }) });
  return { list, create, update, remove };
}
