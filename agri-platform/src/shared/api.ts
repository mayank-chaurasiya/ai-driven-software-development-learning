import { handleMockRequest } from '../mock/dashboard'
import { identity, type Session } from '../mock/personas'
import type { ModuleId } from '../modules'

export type Money = { amount: number; currency: 'INR' | 'RUB' }
export type Metric = { label: string; value: number | Money }
export type Summary = {
  moduleId: ModuleId
  status: 'ready' | 'unavailable' | 'personal' | 'core'
  items: Metric[]
}
export type Page<T> = {
  page: number
  pageSize: number
  total: number
  items: T[]
  updatedAt: string
}

async function get<T>(path: string, session: Session, signal: AbortSignal): Promise<T> {
  const { persona, companyId } = identity(session)
  const headers = new Headers()
  if (session.signedIn) headers.set('Authorization', 'Bearer mock-' + persona)
  if (companyId) headers.set('X-Company-Id', companyId)
  const request = new Request(new URL(path, window.location.origin), { headers, signal })
  const response = await handleMockRequest(request, session.mode)
  if (!response.ok) throw new Error('Request failed (' + response.status + ')')
  return response.json()
}

export function getDashboard(session: Session, signal: AbortSignal, page = 1, pageSize = 8) {
  return get<Page<Summary>>(
    `/api/v1/integration/dashboard?page=${page}&pageSize=${pageSize}`, session, signal,
  )
}
