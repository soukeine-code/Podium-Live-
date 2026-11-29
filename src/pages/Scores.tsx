import { useState, type FormEvent } from 'react'
import { Pencil } from 'lucide-react'
import { toast } from 'sonner'
import { useEvents } from '../hooks/useEvents'
import { useRecentScores } from '../hooks/useScores'
import { useLoader } from '../hooks/useLoader'
import { listTeamOptions } from '../services/teamService'
import { getScore, insertScore, updateScore } from '../services/scoreService'
import { errorMessage } from '../services/supabase'
import { ConfirmDialog } from '../components/ui/Modal'
import { ErrorBox, PageTitle, Spinner } from '../components/ui/States'
import { fmtDate } from '../utils/calculations'

export default function Scores() {
  const { events } = useEvents()
  const teamsQ = useLoader(listTeamOptions)
  const { scores, loading, error, reload } = useRecentScores(20)
  const [eventId, setEventId] = useState('')
  const [teamId, setTeamId] = useState('')
  const [value, setValue] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirm, setConfirm] = useState<{ id: string; old: number; next: number } | null>(null)
  const teams = teamsQ.data ?? []

  const reset = () => { setValue(''); setTeamId(''); setErr('') }
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const n = Number(value)
    if (!eventId) return setErr('Sélectionnez une épreuve.')
    if (!teamId) return setErr('Sélectionnez une équipe.')
    if (value.trim() === '' || !Number.isInteger(n) || n < 0 || n > 100) return setErr('Le score doit être un nombre entier compris entre 0 et 100.')
    setErr(''); setBusy(true)
    try {
      if ((await insertScore(teamId, eventId, n)) === 'ok') { toast.success('Score enregistré.'); reset(); reload() }
      else {
        const ex = await getScore(teamId, eventId)
        if (ex) setConfirm({ id: ex.id, old: ex.score, next: n })
      }
    } catch (e) { setErr(errorMessage(e)) }
    setBusy(false)
  }
  const doUpdate = async () => {
    if (!confirm) return
    try { await updateScore(confirm.id, confirm.next); toast.success('Score corrigé.'); reset(); reload() } catch (e) { toast.error(errorMessage(e)) }
    setConfirm(null)
  }
  const teamName = teams.find(t => t.id === teamId)?.name

  return (
    <>
      <PageTitle title="Saisie des scores" subtitle="Un seul score par équipe et par épreuve." />
      <form onSubmit={submit} noValidate className="card mb-8 grid max-w-3xl gap-4 sm:grid-cols-3">
        <div><label htmlFor="ev" className="label">Épreuve</label>
          <select id="ev" className="input" value={eventId} onChange={e => setEventId(e.target.value)}>
            <option value="">Choisir…</option>{events.map(ev => <option key={ev.id} value={ev.id}>{ev.order_index}. {ev.name}{ev.status === 'active' ? ' (en cours)' : ''}</option>)}</select></div>
        <div><label htmlFor="tm" className="label">Équipe</label>
          <select id="tm" className="input" value={teamId} onChange={e => setTeamId(e.target.value)}>
            <option value="">Choisir…</option>{teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></div>
        <div><label htmlFor="sc" className="label">Score (0 à 100)</label>
          <input id="sc" type="number" inputMode="numeric" min={0} max={100} step={1} className="input" value={value} onChange={e => setValue(e.target.value)} /></div>
        {err && <p role="alert" className="err sm:col-span-3">{err}</p>}
        <div className="sm:col-span-3"><button className="btn-primary" disabled={busy}>{busy ? 'Enregistrement…' : 'Valider le score'}</button></div>
      </form>

      <h2 className="mb-3 text-lg font-bold">Dernières saisies</h2>
      {error && <ErrorBox message={error} onRetry={reload} />}
      {loading ? <Spinner /> : (
        <div className="card overflow-x-auto !p-0">
          <table className="w-full min-w-[560px]">
            <thead><tr className="border-b border-slate-200 dark:border-white/10"><th className="th">Équipe</th><th className="th">Épreuve</th><th className="th">Score</th><th className="th">Date de saisie</th><th className="th"><span className="sr-only">Action</span></th></tr></thead>
            <tbody>
              {scores.length === 0 && <tr><td className="td text-slate-500" colSpan={5}>Aucun score enregistré pour le moment.</td></tr>}
              {scores.map(s => (
                <tr key={s.id} className="border-b border-slate-100 last:border-0 dark:border-white/5">
                  <td className="td"><span className="mr-2 inline-block h-3 w-3 rounded-full align-middle" style={{ background: s.teams?.color }} />{s.teams?.name}</td>
                  <td className="td">{s.events?.name}</td><td className="td font-bold">{s.score}</td><td className="td text-slate-500">{fmtDate(s.updated_at)}</td>
                  <td className="td text-right"><button className="btn-ghost" onClick={() => { setEventId(s.event_id); setTeamId(s.team_id); setValue(String(s.score)); window.scrollTo({ top: 0, behavior: 'smooth' }) }}><Pencil className="h-4 w-4" />Modifier</button></td>
                </tr>))}
            </tbody>
          </table>
        </div>
      )}
      {confirm && <ConfirmDialog title="Score déjà saisi" confirmLabel="Remplacer le score" message={`${teamName} a déjà ${confirm.old} points sur cette épreuve. Remplacer par ${confirm.next} ?`} onConfirm={doUpdate} onCancel={() => setConfirm(null)} />}
    </>
  )
}
