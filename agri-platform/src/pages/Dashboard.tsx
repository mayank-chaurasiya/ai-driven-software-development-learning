import { useEffect, useState } from 'react'
import { ArrowUpRight, Building2, Clock3, CloudOff, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { modules } from '../modules'
import { identity, type Session } from '../mock/personas'
import { getDashboard, type Summary, type Page, type Metric } from '../shared/api'
import { formatTime, formatValue } from '../shared/format'
import { Card, Feedback, LoadingCards, ModuleArt } from '../shared/ui'

function SummaryTable({ items, path, name }: { items: Metric[]; path: string; name: string }) {
  return <table className="data-table" aria-label={name}>
    <tbody>
      {items.map(({ label, value }, index) => (
        <tr key={index}>
          <td>
            <Link to={path} className="flex items-center justify-between gap-2 py-2">
              <span>{label}</span>
              <strong className="text-right font-bold whitespace-nowrap text-ink">{formatValue(value)}</strong>
            </Link>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
}

function SummaryCard({ data }: { data: Summary }) {
  const module = modules.find(m => m.id === data.moduleId)!
  const path = '/' + module.id
  return <Card className="summary-card">
    <h2>
      <Link className="flex items-center gap-2 font-bold hover:text-forest" to={path}>
        <ModuleArt module={module} className="size-11 shrink-0" />
        {module.name}
        <ArrowUpRight className="ml-auto shrink-0 text-muted" size={17} />
      </Link>
    </h2>
    {data.status === 'ready' && <SummaryTable items={data.items} path={path} name={module.name} />}
    {data.status === 'core' && <p>{module.description}</p>}
    {data.status === 'personal' && <p>Company summaries are hidden in personal view.</p>}
    {data.status === 'unavailable' && <span className="badge unavailable"><CloudOff size={15} /> Not available</span>}
  </Card>
}

type LoadState = { status: 'loading' | 'error' } | { status: 'success'; page: Page<Summary> }

export function Dashboard({ session, resetMode }: { session: Session; resetMode: () => void }) {
  const { name, role, companyName } = identity(session)
  const [state, setState] = useState<LoadState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    getDashboard(session, controller.signal).then(page => {
      if (!controller.signal.aborted) setState({ status: 'success', page })
    }).catch(() => {
      if (!controller.signal.aborted) setState({ status: 'error' })
    })
    return () => controller.abort()
  }, [session, attempt])

  function retry() {
    setState({ status: 'loading' })
    resetMode()
    setAttempt(value => value + 1)
  }

  return <>
    <div className="dashboard-title">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
          <strong className="font-semibold">{name}</strong>
          <span className="badge">{role}</span>
          <span className="flex items-center gap-1.5 text-sm text-muted">
            {session.personal ? <UserRound size={16} /> : <Building2 size={16} />}{companyName}
          </span>
        </div>
      </div>
      {state.status === 'success' && <time className="flex items-center gap-1.5 text-xs text-muted" dateTime={state.page.updatedAt}>
        <Clock3 size={14} /> Updated {formatTime(state.page.updatedAt)}
      </time>}
    </div>
    {state.status === 'loading' && <LoadingCards count={modules.length} />}
    {state.status === 'error' && <Feedback error onReset={retry} />}
    {state.status === 'success' && (state.page.items.length
      ? <div className="module-grid">
          {state.page.items.map(entry => <SummaryCard key={entry.moduleId} data={entry} />)}
        </div>
      : <Feedback error={false} onReset={retry} />)}
  </>
}
