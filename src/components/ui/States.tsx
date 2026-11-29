import { AlertTriangle, Inbox, Loader2 } from 'lucide-react'
import type { ReactNode } from 'react'

export const Spinner = ({ label = 'Chargement…' }: { label?: string }) => (
  <div role="status" className="flex items-center justify-center gap-2 py-12 text-slate-500"><Loader2 className="h-5 w-5 animate-spin" />{label}</div>
)
export const ErrorBox = ({ message, onRetry }: { message: string; onRetry?: () => void }) => (
  <div role="alert" className="flex items-center gap-3 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
    <AlertTriangle className="h-5 w-5 shrink-0" /><span className="flex-1">{message}</span>
    {onRetry && <button className="btn-ghost" onClick={onRetry}>Réessayer</button>}
  </div>
)
export const Empty = ({ title, children }: { title: string; children?: ReactNode }) => (
  <div className="flex flex-col items-center gap-2 py-12 text-center text-slate-500"><Inbox className="h-8 w-8" /><p className="font-semibold">{title}</p>{children}</div>
)
export const PageTitle = ({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
    <div><h1 className="text-2xl font-extrabold">{title}</h1>{subtitle && <p className="text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>}</div>
    <div className="flex flex-wrap gap-2">{children}</div>
  </div>
)
