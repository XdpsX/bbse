import type { ErrorParams, FieldError } from '@/types/api'

/** Used when no service answered, so there is no error body to read. */
export const NETWORK_ERROR = 'NETWORK_ERROR'

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly params: ErrorParams
  readonly fieldErrors: FieldError[]

  constructor(status: number, code: string, params: ErrorParams = {}, fieldErrors: FieldError[] = []) {
    super(code)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.params = params
    this.fieldErrors = fieldErrors
  }
}

export function get<T>(path: string): Promise<T> {
  return request<T>(path)
}

export function post<T>(path: string, body?: unknown): Promise<T> {
  return send<T>('POST', path, body)
}

export function put<T>(path: string, body: unknown): Promise<T> {
  return send<T>('PUT', path, body)
}

export function del(path: string): Promise<void> {
  return request<void>(path, { method: 'DELETE' })
}

function send<T>(method: string, path: string, body?: unknown): Promise<T> {
  return request<T>(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`/api${path}`, init)
  } catch {
    throw new ApiError(0, NETWORK_ERROR)
  }
  if (!response.ok) {
    throw await toApiError(response)
  }
  return response.status === 204 ? (undefined as T) : response.json()
}

async function toApiError(response: Response): Promise<ApiError> {
  try {
    const problem = await response.json()
    if (typeof problem.code === 'string') {
      return new ApiError(response.status, problem.code, problem.params, problem.errors)
    }
  } catch {
    // Not JSON: the proxy answered because the service is down.
  }
  return new ApiError(response.status, NETWORK_ERROR)
}
