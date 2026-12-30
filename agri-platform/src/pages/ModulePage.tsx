import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { AgriModule } from '../modules'
import { Card, ModuleArt } from '../shared/ui'

export function ModulePage({ module }: { module: AgriModule }) {
  return <>
    <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm font-semibold text-forest hover:underline">
      <ArrowLeft size={17} /> Back to dashboard
    </Link>
    <Card className="mt-6 flex flex-col items-center px-5 py-16 text-center">
      <ModuleArt module={module} className="size-32" />
      <span className="badge mt-5">Coming soon</span>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">{module.name}</h1>
      <p className="mt-2 text-muted">Owned by Group {module.group}</p>
    </Card>
  </>
}
