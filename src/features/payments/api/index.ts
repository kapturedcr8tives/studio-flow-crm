import { apiClient } from '@/api/http';
import { Endpoints } from '@/api/endpoints';
import type { Payment } from '../types';

export const paymentsApi = {
  list: () => apiClient.get(Endpoints.payments, { auth: true }) as Promise<{ data: Payment[] } | Payment[]>,
};
