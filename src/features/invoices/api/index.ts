import { apiClient } from '@/api/http';
import { Endpoints } from '@/api/endpoints';
import type { Invoice } from '../types';

export const invoicesApi = {
  list: () => apiClient.get(Endpoints.invoices, { auth: true }) as Promise<{ data: Invoice[] } | Invoice[]>,
  get: (id: string) => apiClient.get(Endpoints.invoice(id), { auth: true }) as Promise<{ data: Invoice } | Invoice>,
  create: (payload: Partial<Invoice>) => apiClient.post(Endpoints.invoices, payload, { auth: true }),
  update: (id: string, payload: Partial<Invoice>) => apiClient.patch(Endpoints.invoice(id), payload, { auth: true }),
  remove: (id: string) => apiClient.delete(Endpoints.invoice(id), { auth: true }),
};
