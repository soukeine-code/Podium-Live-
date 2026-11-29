import { useState, type FormEvent } from 'react'
import { ArrowDown, ArrowUp, CheckCircle2, Pencil, Play, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useEvents } from '../hooks/useEvents'
import { createEvent, deleteEvent, setEventStatus, swapOrder, updateEvent } from '../services/eventService'
import { errorMessage } from '../services/supabase'
import { ConfirmDialog, Modal } from '../components/ui/Modal'
import { Empty, ErrorBox, PageTitle, Spinner } from '../components/ui/States'
import type { EventItem, EventStatus } from '../types'

const LABELS: Record<EventStatus, { text: string; cls: string }> = {
  pending: { text: 'À venir', cls: 'bg-slate-200 text-slate-700 dark:bg-white/10 dark:text-slate-300' },
  active: { text: 'En cours', cls: 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300' },
  completed: { text: 'Terminée', cls: 'bg-electric/20 text-electric dark:text-blue-300' }
}

function EventForm({ item, onSave, onCancel }: { item?: EventItem; onSave: (v: { name: string; description: string }) => Promise<void>; onCancel: () => void }) {
  const [name, setName] = useState(item?.name ?? '')
  const [description, setDescription] = useState(item?.description ?? '')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return setErr("Le nom de l'épreuve est obligatoire.")
    setBusy(true); await onSave({ name, description }); setBusy(false)
  }
  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div><label htmlFor="en" className="label">Nom de l'épreuve</label><input id="en" className="input" value={name} onChange={e => { setName(e.target.value); setErr('') }} aria-invalid={!!err} />{err && <p role="alert" className="err">{err}</p>}</div>
      <div><label htmlFor="ed" className="label">Description</label><textarea id="ed" rows={3} className="input" value={description} onChange={e => setDescription(e.target.value)} /></div>
      <div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={onCancel}>Annuler</button><button className="btn-primary" disabled={busy}>Enregistrer</button></div>
    </form>
  )
}

export default function Events() {
  const { events, loading, error, reload } = useEvents()
  const [editing, setEditing] = useState<EventItem | 'new' | null>(null)
  const [deleting, setDeleting] = useState<EventItem | null>(null)
  const run = async (fn: () => Promise<void>, ok?: string) => { try { await fn(); if (ok) toast.success(ok); reload() } catch (e) { toast.error(errorMessage(e)) } }

  const save = async (v: { name: string; description: string }) => {
    const next = events.length ? Math.max(...events.map(e => e.order_index)) + 1 : 1
    await run(async () => { editing === 'new' ? await createEvent(v, next) : await updateEvent((editing as EventItem).id, v); setEditing(null) }, editing === 'new' ? 'Épreuve ajoutée.' : 'Épreuve modifiée.')
  }
  const move = (i: number, d: -1 | 1) => run(() => swapOrder(events[i], events[i + d]))

  return (
    <>
      <PageTitle title="Épreuves" subtitle="L'ordre définit la chronologie des graphiques.">
        <button className="btn-primary" onClick={() => setEditing('new')}><Plus className="h-4 w-4" />Ajouter une épreuve</button>
      </PageTitle>
      {error && <ErrorBox message={error} onRetry={reload} />}
      {loading ? <Spinner /> : events.length === 0 ? <Empty title="Aucune épreuve">Créez la première épreuve du concours.</Empty> : (
        <ol className="space-y-3">
          {events.map((e, i) => (
            <li key={e.id} className="card flex flex-wrap items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy text-sm font-bold text-gold dark:bg-white/10">{i + 1}</span>
              <div className="min-w-0 flex-1"><p className="font-bold">{e.name}</p>{e.description && <p className="text-sm text-slate-500 dark:text-slate-400">{e.description}</p>}</div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${LABELS[e.status].cls}`}>{LABELS[e.status].text}</span>
              <div className="flex flex-wrap gap-1">
                {e.status !== 'active' && <button className="btn-ghost" onClick={() => run(() => setEventStatus(e.id, 'active'), 'Épreuve activée.')}><Play className="h-4 w-4" />Activer</button>}
                {e.status !== 'completed' && <button className="btn-ghost" onClick={() => run(() => setEventStatus(e.id, 'completed'), 'Épreuve terminée.')}><CheckCircle2 className="h-4 w-4" />Terminer</button>}
                <button aria-label="Monter" className="btn-ghost !px-2" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp className="h-4 w-4" /></button>
                <button aria-label="Descendre" className="btn-ghost !px-2" disabled={i === events.length - 1} onClick={() => move(i, 1)}><ArrowDown className="h-4 w-4" /></button>
                <button aria-label={`Modifier ${e.name}`} className="btn-ghost !px-2" onClick={() => setEditing(e)}><Pencil className="h-4 w-4" /></button>
                <button aria-label={`Supprimer ${e.name}`} className="btn-ghost !px-2 text-red-500" onClick={() => setDeleting(e)}><Trash2 className="h-4 w-4" /></button>
              </div>
            </li>
          ))}
        </ol>
      )}
      {editing && <Modal title={editing === 'new' ? 'Nouvelle épreuve' : "Modifier l'épreuve"} onClose={() => setEditing(null)}><EventForm item={editing === 'new' ? undefined : editing} onSave={save} onCancel={() => setEditing(null)} /></Modal>}
      {deleting && <ConfirmDialog danger title="Supprimer l'épreuve" confirmLabel="Supprimer" message={`Supprimer « ${deleting.name} » ? Les scores associés seront supprimés.`} onCancel={() => setDeleting(null)} onConfirm={() => { const d = deleting; setDeleting(null); run(() => deleteEvent(d.id), 'Épreuve supprimée.') }} />}
    </>
  )
}
