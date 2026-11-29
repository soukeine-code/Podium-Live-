import { useEffect, useState } from 'react'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useTeams } from '../hooks/useTeams'
import { deleteTeam, PAGE_SIZE } from '../services/teamService'
import { errorMessage } from '../services/supabase'
import { TeamForm } from '../components/teams/TeamForm'
import { ConfirmDialog, Modal } from '../components/ui/Modal'
import { Empty, ErrorBox, PageTitle, Spinner } from '../components/ui/States'
import type { Team } from '../types'

export default function Teams() {
  const [input, setInput] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [editing, setEditing] = useState<Team | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Team | null>(null)
  const { teams, count, loading, error, reload } = useTeams(search, page)

  useEffect(() => { const t = setTimeout(() => { setSearch(input); setPage(0) }, 300); return () => clearTimeout(t) }, [input])
  const pages = Math.max(1, Math.ceil(count / PAGE_SIZE))

  const confirmDelete = async () => {
    if (!deleting) return
    try { await deleteTeam(deleting.id); toast.success('Équipe supprimée.'); reload() } catch (e) { toast.error(errorMessage(e)) }
    setDeleting(null)
  }
  return (
    <>
      <PageTitle title="Équipes" subtitle={`${count} équipe${count > 1 ? 's' : ''}`}>
        <button className="btn-primary" onClick={() => setEditing('new')}><Plus className="h-4 w-4" />Ajouter une équipe</button>
      </PageTitle>
      <div className="relative mb-4 max-w-md"><Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <label htmlFor="search" className="sr-only">Rechercher une équipe</label>
        <input id="search" className="input pl-9" placeholder="Rechercher par nom ou école…" value={input} onChange={e => setInput(e.target.value)} /></div>
      {error && <ErrorBox message={error} onRetry={reload} />}
      {loading ? <Spinner /> : teams.length === 0 ? <Empty title="Aucune équipe trouvée">Ajoutez votre première équipe pour commencer.</Empty> : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {teams.map(t => (
            <div key={t.id} className="card flex items-center gap-3" style={{ borderLeft: `6px solid ${t.color}` }}>
              <div className="min-w-0 flex-1"><p className="truncate font-bold">{t.name}</p><p className="truncate text-sm text-slate-500 dark:text-slate-400">{t.school}</p></div>
              <button aria-label={`Modifier ${t.name}`} className="btn-ghost !px-2" onClick={() => setEditing(t)}><Pencil className="h-4 w-4" /></button>
              <button aria-label={`Supprimer ${t.name}`} className="btn-ghost !px-2 text-red-500" onClick={() => setDeleting(t)}><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      )}
      {pages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-3 text-sm">
          <button className="btn-ghost" disabled={page === 0} onClick={() => setPage(p => p - 1)}>Précédent</button>
          <span>Page {page + 1} / {pages}</span>
          <button className="btn-ghost" disabled={page + 1 >= pages} onClick={() => setPage(p => p + 1)}>Suivant</button>
        </div>
      )}
      {editing && <Modal title={editing === 'new' ? 'Nouvelle équipe' : "Modifier l'équipe"} onClose={() => setEditing(null)}>
        <TeamForm team={editing === 'new' ? undefined : editing} onDone={() => { setEditing(null); reload() }} /></Modal>}
      {deleting && <ConfirmDialog danger title="Supprimer l'équipe" confirmLabel="Supprimer" message={`Supprimer « ${deleting.name} » ? Tous ses scores seront aussi supprimés.`} onConfirm={confirmDelete} onCancel={() => setDeleting(null)} />}
    </>
  )
}
