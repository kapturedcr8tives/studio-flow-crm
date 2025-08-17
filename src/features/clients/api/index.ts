import { apiClient } from '@/api/http';
import { Endpoints } from '@/api/endpoints';
import type { Client } from '../types';

export const clientsApi = {
  list: () => apiClient.get(Endpoints.clients, { auth: true }) as Promise<{ data: Client[] } | Client[]>,
  get: (id: string) => apiClient.get(Endpoints.client(id), { auth: true }) as Promise<{ data: Client } | Client>,
  create: (payload: Partial<Client>) => apiClient.post(Endpoints.clients, payload, { auth: true }),
  update: (id: string, payload: Partial<Client>) => apiClient.patch(Endpoints.client(id), payload, { auth: true }),
  remove: (id: string) => apiClient.delete(Endpoints.client(id), { auth: true }),
};
