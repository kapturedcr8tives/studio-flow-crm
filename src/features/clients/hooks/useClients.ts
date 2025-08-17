import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clientsApi } from '../api';
import type { Client } from '../types';

export function useClients() {
  const qc = useQueryClient();
  const list = useQuery({ queryKey: ['clients'], queryFn: async () => {
    const r = await clientsApi.list();
    const isWrapped = (val: unknown): val is { data: Client[] } =>
      typeof val === 'object' && val !== null && 'data' in val;
    return isWrapped(r) ? r.data : (r as Client[]);
  }});
  const create = useMutation({ mutationFn: (payload: Partial<Client>) => clientsApi.create(payload), onSuccess: () => qc.invalidateQueries({ queryKey: ['clients'] }) });
  const update = useMutation({ mutationFn: ({ id, ...payload }: { id: string } & Partial<Client>) => clientsApi.update(id, payload), onSuccess: () => qc.invalidateQueries({ queryKey: ['clients'] }) });
  const remove = useMutation({ mutationFn: (id: string) => clientsApi.remove(id), onSuccess: () => qc.invalidateQueries({ queryKey: ['clients'] }) });
  return { list, create, update, remove };
}
