export type ApiResult<T> = { data: T };

async function get<T>(url: string): Promise<T> {
  const token = (() => {
    try { return localStorage.getItem("auth:token") || undefined; } catch { return undefined; }
  })();
  const res = await fetch(url, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  if (!res.ok) throw new Error(`GET ${url} failed: ${res.status}`);
  const json = await res.json();
  return (json.data ?? json) as T;
}

async function patch<T, B = unknown>(url: string, body: B): Promise<T> {
  const token = (() => {
    try { return localStorage.getItem("auth:token") || undefined; } catch { return undefined; }
  })();
  const res = await fetch(url, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(body ?? {}),
  });
  if (!res.ok) throw new Error(`PATCH ${url} failed: ${res.status}`);
  const text = await res.text();
  if (!text) return undefined as unknown as T;
  try {
    const json = JSON.parse(text);
    return (json.data ?? json) as T;
  } catch {
    return undefined as unknown as T;
  }
}

async function del<T>(url: string): Promise<T> {
  const token = (() => {
    try { return localStorage.getItem("auth:token") || undefined; } catch { return undefined; }
  })();
  const res = await fetch(url, {
    method: "DELETE",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  if (!res.ok && res.status !== 204) throw new Error(`DELETE ${url} failed: ${res.status}`);
  return undefined as unknown as T;
}

export interface SharedInvoiceDTO {
  id?: string;
  invoice_number?: string;
  invoiceNumber?: string;
  clientId?: string;
  projectId?: string;
  amount: number;
  tax: number;
  status: string;
  createdAt?: string;
  due_date?: string;
  dueDate?: string;
  paid_date?: string;
  paidDate?: string;
  items?: InvoiceItemDTO[];
  notes?: string;
  currency_code?: string;
  currency_symbol?: string;
}

async function post<T, B = unknown>(url: string, body: B): Promise<T> {
  const token = (() => {
    try { return localStorage.getItem("auth:token") || undefined; } catch { return undefined; }
  })();
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(body ?? {}),
  });
  if (!res.ok) throw new Error(`POST ${url} failed: ${res.status}`);
  // 204 No Content or empty body handling
  if (res.status === 204) return undefined as unknown as T;
  const text = await res.text();
  if (!text) return undefined as unknown as T;
  try {
    const json = JSON.parse(text);
    return (json.data ?? json) as T;
  } catch {
    // Not JSON; return as-is
    return undefined as unknown as T;
  }
}

// DTO Types for the simple API layer
export interface BrandingProfileDTO {
  id: string;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  headingFont: string;
  bodyFont: string;
  logoUrl?: string;
  footerNote?: string;
}

export interface InvoiceItemDTO {
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

export interface InvoiceDTO {
  id: string;
  invoiceNumber: string;
  clientId: string;
  projectId?: string;
  amount: number;
  tax: number;
  status: string;
  createdAt: string;
  dueDate: string;
  paidDate?: string;
  items?: InvoiceItemDTO[];
  notes?: string;
}

// Users
export interface UserDTO {
  id: string;
  email: string;
  name?: string | null;
  role?: string | null;
  avatar_url?: string | null;
}

// Leads
export interface LeadDTO {
  id: string;
  org_id?: string | null;
  owner_id?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  email?: string | null;
  phone?: string | null;
  company?: string | null;
  title?: string | null;
  source?: string | null;
  industry?: string | null;
  company_size?: string | null;
  country?: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface LeadInteractionDTO {
  id: string;
  lead_id: string;
  type: string;
  payload?: Record<string, unknown>;
  occurred_at: string;
}

export interface LeadScoreDTO {
  id: string;
  lead_id: string;
  score: number;
  band: 'hot' | 'warm' | 'cold';
  explain?: string;
  features?: Record<string, unknown>;
  computed_at: string;
}

export interface LeadWeights {
  status?: { qualified?: number; open?: number; new?: number };
  company_size?: { enterprise?: number; mid_market?: number; smb?: number };
  email_domain_b2b?: number;
  interactions?: { click?: number; visit?: number; meeting?: number; max?: number };
}

// Payload used when creating an invoice from the client.
// This matches what the UI sends and what the server expects to receive.
export interface CreateInvoicePayload {
  clientId: string;
  projectId?: string;
  invoiceNumber?: string;
  currency_code?: string;
  currency_symbol?: string;
  amount: number;
  tax: number;
  status: string;
  // Using snake_case to align with server DTO in this project
  due_date: string;
  paid_date?: string;
  notes?: string;
  template_id?: string;
  branding_profile_id?: string | null;
  items?: InvoiceItemDTO[];
}

export const api = {
  listTemplates: () => get<Array<{ id: string; type: string; name: string }>>("/api/templates"),
  listBrandingProfiles: () => get<BrandingProfileDTO[]>("/api/branding-profiles"),
  createBrandingProfile: (payload: Omit<BrandingProfileDTO, "id">) =>
    post<BrandingProfileDTO, Omit<BrandingProfileDTO, "id">>("/api/branding-profiles", payload),
  listInvoices: () => get<InvoiceDTO[]>("/api/invoices"),
  createInvoice: (payload: CreateInvoicePayload) =>
    post<InvoiceDTO, CreateInvoicePayload>("/api/invoices", payload),
  createShareLink: (invoiceId: string) => post<{ token: string }>(`/api/invoices/${invoiceId}/share`, {}),
  getSharedInvoice: (token: string) => get<SharedInvoiceDTO>(`/api/share/${token}`),
  trackView: (token: string) => post<void>(`/api/share/${token}/view`, { ua: navigator.userAgent }),
  stripeCheckout: (payload: { invoiceId: string; successUrl: string; cancelUrl: string }) => post<{ url: string }>("/api/payments/stripe/checkout", payload),
  mpesaStkPush: (payload: { invoiceId: string; phone: string }) => post<{ status: string; reference: string }>("/api/payments/mpesa/stkpush", payload),

  // Users
  me: () => get<UserDTO>("/api/users/me"),
  updateUser: (id: string, payload: Partial<UserDTO>) => patch<UserDTO, Partial<UserDTO>>(`/api/users/${id}`, payload),
  updateMe: (payload: Partial<UserDTO>) => patch<UserDTO, Partial<UserDTO>>(`/api/users/me`, payload),

  // Leads
  listLeads: () => get<LeadDTO[]>("/api/leads"),
  createLead: (payload: Partial<LeadDTO>) => post<LeadDTO, Partial<LeadDTO>>("/api/leads", payload),
  updateLead: (id: string, payload: Partial<LeadDTO>) => patch<LeadDTO, Partial<LeadDTO>>(`/api/leads/${id}`, payload),
  deleteLead: (id: string) => del<void>(`/api/leads/${id}`),
  listLeadInteractions: (id: string) => get<LeadInteractionDTO[]>(`/api/leads/${id}/interactions`),
  createLeadInteraction: (id: string, payload: Omit<LeadInteractionDTO, 'id' | 'lead_id' | 'occurred_at'> & { occurred_at?: string }) =>
    post<LeadInteractionDTO, Omit<LeadInteractionDTO, 'id' | 'lead_id' | 'occurred_at'> & { occurred_at?: string }>(`/api/leads/${id}/interactions`, payload),
  getLeadScore: (id: string) => get<LeadScoreDTO | null>(`/api/leads/${id}/score`),
  scoreLead: (id: string, weights?: LeadWeights) => post<LeadScoreDTO, { weights?: LeadWeights }>(`/api/leads/${id}/score`, { weights }),
  batchScoreLeads: (filters?: { status?: string; owner_id?: string; weights?: LeadWeights }) =>
    post<{ enqueued?: number; updated?: number; batchId?: string }, { status?: string; owner_id?: string; weights?: LeadWeights }>(`/api/leads/score:recompute`, filters || {}),
  suggestWeights: (payload?: { goal?: string; context?: unknown }) => post<{ weights: LeadWeights; note?: string }>(`/api/leads/weights:suggest`, payload || {}),
};
