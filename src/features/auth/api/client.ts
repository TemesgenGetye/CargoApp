import { getApiBaseUrl } from '@/lib/api-config';

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public body: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function messageFromBody(body: unknown): string {
  if (body == null) return 'Request failed';
  if (typeof body === 'string') return body;
  if (typeof body !== 'object') return 'Request failed';
  const o = body as Record<string, unknown>;

  if (typeof o.detail === 'string') return o.detail;
  if (Array.isArray(o.detail) && o.detail.length) {
    return String(o.detail[0]);
  }
  if (Array.isArray(o.non_field_errors) && o.non_field_errors.length) {
    return String(o.non_field_errors[0]);
  }

  const parts: string[] = [];
  for (const [key, val] of Object.entries(o)) {
    if (key === 'detail' || key === 'non_field_errors') continue;
    if (Array.isArray(val)) {
      parts.push(`${key}: ${val.map(String).join(', ')}`);
    } else if (typeof val === 'string') {
      parts.push(`${key}: ${val}`);
    }
  }
  if (parts.length) return parts.join('\n');
  return 'Request failed';
}

export type RequestOptions = Omit<RequestInit, 'body'> & {
  accessToken?: string | null;
  body?: unknown;
};

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const base = getApiBaseUrl();
  if (!base) {
    throw new ApiError('Configure EXPO_PUBLIC_API_BASE_URL in .env', 0, null);
  }

  const url = path.startsWith('http') ? path : `${base}${path.startsWith('/') ? '' : '/'}${path}`;

  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (options.body !== undefined && options.body !== null && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  if (options.accessToken) {
    headers.Authorization = `Bearer ${options.accessToken}`;
  }

  const { accessToken: _a, body, ...rest } = options;
  const init: RequestInit = {
    ...rest,
    headers,
    body: body !== undefined && body !== null ? JSON.stringify(body) : (rest as RequestInit).body,
  };

  const res = await fetch(url, init);
  const text = await res.text();
  let parsed: unknown = null;
  if (text) {
    try {
      parsed = JSON.parse(text) as unknown;
    } catch {
      parsed = { detail: text };
    }
  }

  if (!res.ok) {
    throw new ApiError(messageFromBody(parsed), res.status, parsed);
  }

  return parsed as T;
}
