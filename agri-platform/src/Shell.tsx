import { useEffect, useState, type ReactNode } from 'react'
import { Building2, ChevronRight, House, LayoutDashboard, LogIn, LogOut, Menu, SlidersHorizontal, UserRound } from 'lucide-react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { modules } from './modules'
import { companies, people, identity, type Company, type Persona, type Session } from './mock/personas'
import { Button, Dialog, Dropdown, Select } from './shared/ui'

const roles = Object.entries(people).map(([value, person]) => ({
  value, label: value === 'worker' ? 'Worker (no company)' : person.role, detail: person.name,
}))
const organizations = [
  ...Object.entries(companies).map(([value, label]) => ({ value, label })),
  { value: 'personal', label: 'No company / Individual worker' },
]

function Navigation({ signedIn, onNavigate, onDemo }: {
  signedIn: boolean; onNavigate?: () => void; onDemo: () => void
}) {
  return <>
    <nav aria-label="Main" className="flex-1">
      <NavLink className="nav-item" to="/" end onClick={onNavigate}><House />Home</NavLink>
      {signedIn && <>
        <NavLink className="nav-item" to="/dashboard" onClick={onNavigate}><LayoutDashboard />Dashboard</NavLink>
        <h2 className="nav-label">Modules</h2>
        {modules.map(({ id, name, icon: Icon }) =>
          <NavLink key={id} className="nav-item" to={'/' + id} onClick={onNavigate}>
            <Icon />{name}
          </NavLink>
        )}
      </>}
    </nav>
    {signedIn && <div className="nav-bottom">
      <button className="nav-item w-full" onClick={onDemo}>
        <SlidersHorizontal />Demo controls<ChevronRight className="ml-auto" size={16} />
      </button>
    </div>}
  </>
}

export function Shell({ session, update, children }: {
  session: Session; update: (changes: Partial<Session>) => void; children: ReactNode
}) {
  const [dialog, setDialog] = useState<'drawer' | 'demo' | null>(null)
  const { persona, role, companyName, name, companyId } = identity(session)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const close = () => setDialog(null)
  const demo = () => setDialog('demo')
  const switchRole = (value: string) => {
    const next = value as Persona
    update(next === 'worker' ? { personal: true } : { personal: false, companyRole: next })
  }
  const switchCompany = (value: string) => {
    update(value === 'personal' ? { personal: true } : { personal: false, company: value as Company })
  }
  useEffect(() => {
    window.scrollTo(0, 0)
    const page = modules.find(m => '/' + m.id === pathname)?.name ??
      (pathname === '/dashboard' ? 'Dashboard' : 'Home')
    document.title = page + ' · Agri Platform'
  }, [pathname])
  return (
    <>
      <a className="sr-only focus:not-sr-only fixed top-0 left-0 z-50 bg-white" href="#main">Skip to content</a>
      <header className="site-header">
        <button className="hamburger" aria-label="Open navigation" onClick={() => setDialog('drawer')}>
          <Menu size={23} />
        </button>
        <Link className="brand" to="/" aria-label="Agri Platform home">
          <img src="/mark.svg" width="38" height="38" alt="" />
          <span>Agri Platform</span>
        </Link>
        <div className="header-actions">
          {session.signedIn && <>
            <Dropdown label="Switch company" className="company" selected={companyId ?? 'personal'}
              options={organizations} onChange={switchCompany}>
              {companyId ? <Building2 size={18} /> : <UserRound size={18} />}
              <span className="truncate">{companyId ? companyName : 'Individual worker'}</span>
            </Dropdown>
            <Dropdown label="Switch demo role" selected={persona} options={roles}
              onChange={switchRole} className="profile">
              <span className="avatar">{name.split(' ').map(word => word[0]).join('')}</span>
              <span className="profile-text text-left">
                {name}<span className="block text-xs font-medium text-muted">{role}</span>
              </span>
            </Dropdown>
          </>}
          {session.signedIn ?
            <button className="signout" aria-label="Sign out" title="Sign out" onClick={() => {
              update({ signedIn: false })
              navigate('/', { replace: true })
            }}>
              <LogOut size={18} /><span>Sign out</span>
            </button> :
            <Button className="ml-auto" onClick={() => update({ signedIn: true })}><LogIn size={17} />Sign in</Button>}
        </div>
      </header>
      <aside className="sidebar">
        <Navigation signedIn={session.signedIn} onDemo={demo} />
      </aside>
      <main id="main" tabIndex={-1}>
        <div className="content">{children}</div>
      </main>
      {dialog === 'drawer' && (
        <Dialog title="Agri Platform" onClose={close} drawer>
          <Navigation signedIn={session.signedIn} onNavigate={close} onDemo={demo} />
        </Dialog>
      )}
      {dialog === 'demo' && (
        <Dialog title="Demo controls" onClose={close}>
          <p className="mb-5 text-sm text-muted">Explore the dashboard with sample data. Changes apply only to this tab.</p>
          <div className="space-y-4">
            <Select label="Demo user" value={persona} onChange={e => switchRole(e.target.value)}
              options={roles.map(r => ({ value: r.value, label: r.detail + ' — ' + r.label }))} />
            <Select label="Company" value={companyId ?? 'personal'} options={organizations}
              onChange={e => switchCompany(e.target.value)} />
            <Select label="Dashboard response" value={session.mode}
              onChange={e => update({ mode: e.target.value as Session['mode'] })}
              options={[
                { value: 'normal', label: 'Sample summaries' },
                { value: 'empty', label: 'Empty dashboard' },
                { value: 'error', label: 'Request failed' },
              ]} />
          </div>
          <Button className="mt-6 w-full" onClick={() => { close(); navigate('/dashboard') }}>
            View dashboard
          </Button>
        </Dialog>
      )}
    </>
  )
}
