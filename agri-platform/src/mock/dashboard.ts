import { modules, type ModuleId } from '../modules'
import type { Metric, Money, Page, Summary } from '../shared/api'
import { companies, people, type Company, type Persona, type ResponseMode } from './personas'

type SummaryProvider = (persona: Persona, company: Company | null) => Metric[]
const item = (label: string, value: number | Money) => ({ label, value })
const inr = (amount: number): Money => ({ amount, currency: 'INR' })
const rub = (amount: number): Money => ({ amount, currency: 'RUB' })

// Trade documents intentionally has no provider. Each module is resolved independently.
const providers: Partial<Record<ModuleId, SummaryProvider>> = {
  catalogue: (role, company) => role === 'seller'
    ? [item('Active listings', company === 'green' ? 34 : 19), item('Low stock', 3)]
    : [item('Available products', company === 'green' ? 148 : 96), item('Saved products', 12)],
  orders: (role, company) => [
    item(role === 'seller' ? 'Sales orders' : 'Purchase orders', company === 'green' ? 18 : 13),
    item('Awaiting approval', role === 'buyer' ? 4 : 2),
    item('Completed', 7),
  ],
  logistics: (_, company) => [
    item('In transit', company === 'green' ? 6 : 4), item('Due today', 2),
  ],
  manpower: (role, company) => role === 'worker'
    ? [item('My assignments', 3), item('My upcoming shifts', 5)]
    : [item('Active workers', company === 'green' ? 32 : 24), item('Open positions', 4)],
  machinery: (role, company) => role === 'owner'
    ? [item('My machines', company === 'green' ? 12 : 8), item('On rent', 6), item('Booking requests', 3)]
    : [item('Active rentals', company === 'green' ? 5 : 2), item('Upcoming bookings', 3)],
  billing: (role, company) => {
    if (role === 'worker') return [item('My earnings', inr(12500))]
    const payable = role === 'buyer'
    return [
      item('Open invoices', company === 'green' ? 8 : 6),
      item(payable ? 'Payable' : 'Receivable', inr(company === 'green' ? 124500 : 68200)),
      item(payable ? 'Payable' : 'Receivable', rub(company === 'green' ? 36900 : 22100)),
    ]
  },
}

function summary(moduleId: ModuleId, role: Persona, company: Company | null): Summary {
  const empty = { moduleId, items: [] }
  if (moduleId === 'core') return { ...empty, status: 'core' }
  const provide = providers[moduleId]
  if (!provide) return { ...empty, status: 'unavailable' }
  if (!company && moduleId !== 'manpower' && moduleId !== 'billing') {
    return { ...empty, status: 'personal' }
  }
  try {
    return { moduleId, status: 'ready', items: provide(role, company).slice(0, 3) }
  } catch {
    return { ...empty, status: 'unavailable' }
  }
}

export async function handleMockRequest(request: Request, mode: ResponseMode): Promise<Response> {
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.pathname !== '/api/v1/integration/dashboard') {
    return new Response(null, { status: 404 })
  }
  const role = (Object.keys(people) as Persona[]).find(
    key => request.headers.get('Authorization') === 'Bearer mock-' + key,
  )
  if (!role) return new Response(null, { status: 401 })
  const company = request.headers.get('X-Company-Id') as Company | null
  if (role === 'worker' ? company !== null : !company || !Object.hasOwn(companies, company)) {
    return new Response(null, { status: 403 })
  }
  const page = Number(url.searchParams.get('page') ?? 1)
  const pageSize = Number(url.searchParams.get('pageSize') ?? 8)
  if (![page, pageSize].every(n => Number.isSafeInteger(n) && n > 0)) {
    return new Response(null, { status: 400 })
  }

  await new Promise(resolve => setTimeout(resolve, 340))
  request.signal.throwIfAborted()
  if (mode === 'error') return new Response(null, { status: 503 })
  const entries = mode === 'empty' ? [] : modules
  const start = (page - 1) * pageSize
  return Response.json({
    page, pageSize, total: entries.length, updatedAt: new Date().toISOString(),
    items: entries.slice(start, start + pageSize).map(m => summary(m.id, role, company)),
  } satisfies Page<Summary>)
}
