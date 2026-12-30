import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import '@fontsource-variable/dm-sans/index.css'
import './styles.css'
import { modules } from './modules'
import { Shell } from './Shell'
import { Home } from './pages/Home'
import { Dashboard } from './pages/Dashboard'
import { ModulePage } from './pages/ModulePage'
import { defaultSession, type Session } from './mock/personas'

function App() {
  const [session, setSession] = useState<Session>(() => {
    const saved = sessionStorage.getItem('agri-demo')
    return saved ? JSON.parse(saved) : defaultSession
  })

  function update(changes: Partial<Session>) {
    const next = { ...session, ...changes }
    sessionStorage.setItem('agri-demo', JSON.stringify(next))
    setSession(next)
  }

  return (
    <Shell session={session} update={update}>
      <Routes>
        <Route path="/" element={<Home signedIn={session.signedIn} signIn={() => update({ signedIn: true })} />} />
        {session.signedIn && <>
          <Route path="/dashboard" element={
            <Dashboard key={JSON.stringify(session)} session={session} resetMode={() => update({ mode: 'normal' })} />
          } />
          {modules.map(module => (
            <Route key={module.id} path={'/' + module.id} element={<ModulePage module={module} />} />
          ))}
        </>}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Shell>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode><BrowserRouter><App /></BrowserRouter></StrictMode>)
