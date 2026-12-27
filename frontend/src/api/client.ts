import type { Period } from '../types'

const rawBase = import.meta.env.CLAUDEWALLET_API_URL?.trim()
export const BASE = (rawBase || 'http://localhost:8080').replace(/\/+$/, '')

export function periodQuery(period: Period): string {
  return period ? `?year=${period.year}&month=${period.month}` : ''
}

export async function errorMessage(res: Response): Promise<string> {
  const problem = await res.json().catch(() => null)
  const fields = problem?.errors ? Object.values(problem.errors).flat().join(' ') : ''
  return fields || problem?.detail || `Error ${res.status}`
}

export async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  let res: Response
  try {
    res = await fetch(`${BASE}/api/${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('No se pudo conectar con la API. Revisa que el backend esté en ejecución.')
  }
  if (!res.ok) throw new Error(await errorMessage(res))
  return (res.status === 204 ? undefined : await res.json()) as T
}
