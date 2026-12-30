import { useState } from 'react'
import { ArrowRight, ArrowUpRight, LayoutGrid, List, LogIn } from 'lucide-react'
import { Link } from 'react-router-dom'
import { modules } from '../modules'
import { Button, ModuleArt } from '../shared/ui'

export function Home({ signedIn, signIn }: { signedIn: boolean; signIn: () => void }) {
  const [list, setList] = useState(false)
  return <>
    <section className="hero">
      <h1>Welcome to Agri Platform</h1>
      <p>Manage your agricultural trade, logistics, workforce, and payments in one place.</p>
      {signedIn ? (
        <Link className="btn btn-primary" to="/dashboard">Go to Dashboard <ArrowRight size={18} /></Link>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={signIn}><LogIn size={18} />Sign in</Button>
          <span className="text-sm font-medium">Sign in to access your workspace.</span>
        </div>
      )}
    </section>
    <div className="section-heading">
      <h2>Platform modules</h2>
      <div role="group" aria-label="Module layout" className="view-options">
        <button aria-label="Grid view" title="Grid view" aria-pressed={!list} onClick={() => setList(false)}>
          <LayoutGrid size={17} />
        </button>
        <button aria-label="List view" title="List view" aria-pressed={list} onClick={() => setList(true)}>
          <List size={19} />
        </button>
      </div>
    </div>
    <div className={list ? 'module-list' : 'module-grid'}>
      {modules.map(module => {
        const body = <>
          <ModuleArt module={module} />
          <div>
            <h3>{module.name}</h3>
            <p>{module.description}</p>
          </div>
          {signedIn && <ArrowUpRight className="card-arrow" size={19} />}
        </>
        return signedIn
          ? <Link className="card module-link" key={module.id} to={'/' + module.id}>{body}</Link>
          : <section className="card module-link" key={module.id}>{body}</section>
      })}
    </div>
  </>
}
