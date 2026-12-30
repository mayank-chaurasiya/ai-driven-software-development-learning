import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { Check, ChevronDown, CircleAlert, Inbox, X } from 'lucide-react'
import type { AgriModule } from '../modules'

export function Button({ variant = 'primary', className = '', ...props }:
  ComponentProps<'button'> & { variant?: 'primary' | 'secondary' | 'plain' }) {
  return <button type="button" className={`btn btn-${variant} ${className}`} {...props} />
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`card ${className}`}>{children}</section>
}

export function ModuleArt({ module, className = '' }: { module: AgriModule; className?: string }) {
  const cell = module.group - 1
  const col = cell % 4
  return <span aria-hidden="true" className={`module-art ${className}`}
    style={{ backgroundPosition: `${col * 100 / 3}% ${cell < 4 ? 0 : 100}%` }} />
}

type Option = { value: string; label: string; detail?: string }

export function Dropdown({ label, options, selected, onChange, children, className = '' }: {
  label: string; options: Option[]; selected: string; onChange: (value: string) => void
  children: ReactNode; className?: string
}) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const id = useId()
  useEffect(() => {
    if (!open) return
    const outside = (e: Event) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [open])
  function close() {
    setOpen(false)
    trigger.current?.focus()
  }
  return (
    <div className={`dropdown relative ${className}`} ref={root}
      onKeyDown={e => { if (e.key === 'Escape' && open) close() }}>
      <button type="button" ref={trigger} aria-label={label + ', ' + options.find(o => o.value === selected)?.label}
        aria-expanded={open} aria-controls={open ? id : undefined} title={label}
        className="dropdown-trigger flex items-center rounded-lg hover:bg-mist"
        onClick={() => setOpen(!open)}>
        {children}
        <ChevronDown size={16} className={'shrink-0 text-muted ' + (open ? 'rotate-180' : '')} />
      </button>
      {open && (
        <div id={id} className="dropdown-panel z-40 mt-2 w-72 rounded-xl border border-line bg-white p-1.5 shadow-lg">
          <p className="nav-label px-3 py-2">{label}</p>
          {options.map(option => (
            <button key={option.value} aria-pressed={selected === option.value}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium hover:bg-mist aria-pressed:bg-pale aria-pressed:text-forest"
              onClick={() => { onChange(option.value); close() }}>
              <span>{option.label}
                {option.detail && <span className="block text-xs font-normal text-muted">{option.detail}</span>}
              </span>
              {option.value === selected && <Check size={17} />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export function Select({ label, options, ...props }: ComponentProps<'select'> & {
  label: string; options: Option[]
}) {
  return <label className="block text-sm font-semibold">{label}
    <select className="mt-1.5 block w-full rounded-lg border border-line bg-white p-2.5 font-normal" {...props}>
      {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
  </label>
}

export function Dialog({ title, onClose, drawer = false, children }: {
  title: string; onClose: () => void; drawer?: boolean; children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog ref={ref} aria-label={title} onCancel={onClose}
      onClick={e => { if (e.target === ref.current) onClose() }}
      className={drawer ? 'drawer' : 'modal'}>
      <div className={drawer ? 'flex min-h-full flex-col' : 'p-6'}>
        <div className={`flex items-center justify-between ${drawer ? 'border-b border-line px-5 py-3' : 'mb-4'}`}>
          <h2 className="text-xl font-bold">{title}</h2>
          <Button variant="plain" aria-label="Close" onClick={onClose}><X size={20} /></Button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

export function LoadingCards({ count }: { count: number }) {
  return <div role="status" className="module-grid">
    <span className="sr-only">Loading dashboard</span>
    {Array.from({ length: count }, (_, index) => (
      <Card key={index} className="h-56 p-5 motion-safe:animate-pulse">
        <div className="mb-7 h-12 w-12 rounded-xl bg-mist" />
        {[70, 100, 90].map(width => <div key={width}
          style={{ width: width + '%' }} className="mt-3 h-4 rounded bg-mist" />)}
      </Card>
    ))}
  </div>
}

export function Feedback({ error, onReset }: { error: boolean; onReset: () => void }) {
  const Icon = error ? CircleAlert : Inbox
  return <Card className="px-5 py-14 text-center">
    <div role={error ? 'alert' : 'status'}>
      <Icon className={`mx-auto mb-4 ${error ? 'text-red-700' : 'text-forest'}`} size={32} />
      <h2 className="text-xl font-bold">{error ? 'Dashboard unavailable' : 'No summaries yet'}</h2>
      <p className="mt-2 mb-5 text-muted">{error ? 'We couldn’t load the module summaries.' : 'There are no module summaries to display.'}</p>
    </div>
    <Button onClick={onReset}>{error ? 'Try again' : 'Restore sample data'}</Button>
  </Card>
}
