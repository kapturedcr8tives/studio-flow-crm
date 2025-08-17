/* Centralized HTTP client with auth + JSON handling */
import { getEnv } from '@/config/env';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface RequestOptions extends RequestInit {
  json?: unknown; // body as JSON
  auth?: boolean; // attach Authorization header from localStorage
}

const { VITE_API_BASE = '' } = getEnv();

function buildURL(path: string) {
  if (path.startsWith('http')) return path;
  return `${VITE_API_BASE}${path}`;
}

async function parseBody(res: Response): Promise<unknown> {
  const text = await res.text();
  if (!text) return undefined;
  try { return JSON.parse(text); } catch { return text; }
}

interface HttpError extends Error { status?: number; body?: unknown }

export async function http(path: string, method: HttpMethod = 'GET', opts: RequestOptions = {}) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const initHeaders: HeadersInit = { ...headers, ...(opts.headers as HeadersInit) };
  const init: RequestInit = { ...opts, method, headers: initHeaders };

  if (opts.json !== undefined) {
    init.body = JSON.stringify(opts.json);
  }

  if (opts.auth) {
    const token = localStorage.getItem('auth:token');
    if (token) (init.headers as Record<string, string>).Authorization = `Bearer ${token}`;
  }

  const res = await fetch(buildURL(path), init);
  if (!res.ok) {
    const errBody = await parseBody(res);
    const message = typeof errBody === 'object' && errBody && 'error' in errBody ? String((errBody as { error?: unknown }).error) : res.statusText;
    const httpError = new Error(message) as HttpError;
    httpError.status = res.status;
    httpError.body = errBody;
    throw httpError;
  }
  if (res.status === 204) return undefined;
  return parseBody(res);
}

export const apiClient = {
  get: (p: string, o?: RequestOptions) => http(p, 'GET', o),
  post: (p: string, j?: unknown, o?: RequestOptions) => http(p, 'POST', { ...o, json: j }),
  put: (p: string, j?: unknown, o?: RequestOptions) => http(p, 'PUT', { ...o, json: j }),
  patch: (p: string, j?: unknown, o?: RequestOptions) => http(p, 'PATCH', { ...o, json: j }),
  delete: (p: string, o?: RequestOptions) => http(p, 'DELETE', o),
};
