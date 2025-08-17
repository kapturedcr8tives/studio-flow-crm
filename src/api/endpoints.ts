// Centralized API endpoints and builders
export const Endpoints = {
  auth: {
    login: '/api/auth/login',
    register: '/api/auth/register',
    refresh: '/api/auth/refresh',
    me: '/api/users/me',
  },
  users: (id: string) => `/api/users/${id}`,
  clients: '/api/clients',
  client: (id: string) => `/api/clients/${id}`,
  invoices: '/api/invoices',
  invoice: (id: string) => `/api/invoices/${id}`,
  invoiceShare: (token: string) => `/api/invoices/share/${token}`,
  payments: '/api/payments',
  products: '/api/products',
  priceRules: '/api/price-rules',
  leads: '/api/leads',
  lead: (id: string) => `/api/leads/${id}`,
  leadInteractions: (id: string) => `/api/leads/${id}/interactions`,
  leadScore: (id: string) => `/api/leads/${id}/score`,
  leadScoreBatch: '/api/leads/score:recompute',
  leadWeightsSuggest: '/api/leads/weights:suggest',
  // New modules
  tasks: '/api/tasks',
  task: (id: string) => `/api/tasks/${id}`,
  team: '/api/team',
  teamMember: (id: string) => `/api/team/${id}`,
  reports: {
    revenue: '/api/reports/revenue',
    pipeline: '/api/reports/pipeline',
  },
} as const;
