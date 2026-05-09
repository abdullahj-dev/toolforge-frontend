import { tokenStorage } from './tokens'

interface ApiResult<T> {
  data: T | null
  error: string | null
  errorData?: unknown
}

// 🧠 Normalize path: always ensure trailing slash
function normalizePath(path: string): string {
  if (!path) return path

  // Ignore full URLs (just in case)
  if (path.startsWith('http')) return path

  return path.endsWith('/') ? path : `${path}/`
}

function buildHeaders(requireAuth: boolean): HeadersInit {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }

  if (requireAuth) {
    const token = tokenStorage.getAccess()
    if (token) headers['Authorization'] = `Bearer ${token}`
  }

  return headers
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  requireAuth = true
): Promise<ApiResult<T>> {
  try {
    const normalizedPath = normalizePath(path)

    const res = await fetch(normalizedPath, {
      method,
      headers: buildHeaders(requireAuth),
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })

    if (res.status === 204) return { data: null, error: null }

    const json = await res.json().catch(() => null)

    if (!res.ok) {
      const message =
        json?.detail ||
        json?.error ||
        json?.non_field_errors?.[0] ||
        `Request failed (${res.status})`

      return { data: null, error: message, errorData: json }
    }

    return { data: json as T, error: null }
  } catch {
    return {
      data: null,
      error: 'Network error. Please check your connection.',
    }
  }
}

export const api = {
  get: <T>(path: string, requireAuth = true) =>
    request<T>('GET', path, undefined, requireAuth),

  post: <T>(path: string, body: unknown, requireAuth = true) =>
    request<T>('POST', path, body, requireAuth),

  patch: <T>(path: string, body: unknown, requireAuth = true) =>
    request<T>('PATCH', path, body, requireAuth),

  delete: <T>(path: string, requireAuth = true) =>
    request<T>('DELETE', path, undefined, requireAuth),

  upload: async <T>(path: string, formData: FormData): Promise<ApiResult<T>> => {
    try {
      const token = tokenStorage.getAccess()

      const normalizedPath = normalizePath(path)

      const res = await fetch(normalizedPath, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      })

      if (res.status === 204) return { data: null, error: null }

      const json = await res.json().catch(() => null)

      if (!res.ok) {
        const message =
          json?.detail || json?.error || `Upload failed (${res.status})`

        return { data: null, error: message, errorData: json }
      }

      return { data: json as T, error: null }
    } catch {
      return { data: null, error: 'Upload failed. Check your connection.' }
    }
  },
}

export function parseDjangoErrors(errorData: unknown): Record<string, string> {
  if (!errorData || typeof errorData !== 'object') return {}

  const result: Record<string, string> = {}

  for (const [key, val] of Object.entries(
    errorData as Record<string, unknown>
  )) {
    if (Array.isArray(val)) result[key] = val[0] as string
    else if (typeof val === 'string') result[key] = val
  }

  return result
}