import { Link } from 'react-router-dom'
import { CalendarCheck, ClipboardList, Crown, Monitor, UserCheck, Users } from 'lucide-react'
import { useLeaderboard } from '../hooks/useLeaderboard'
import { useRecentScores } from '../hooks/useScores'
import { useLoader } from '../hooks/useLoader'
import { useRealtime } from '../hooks/useRealtime'
import { fetchCounts } from '../services/scoreService'
import { RankTable } from '../components/ranking/RankTable'
import { ErrorBox, PageTitle, Spinner } from '../components/ui/States'
import { fmtDate } from '../utils/calculations'
import type { ReactNode } from 'react'

const Stat = ({ icon, label, value }: { icon: ReactNode; label: string; value: ReactNode }) => (
  <div className="card flex items-center gap-4"><div className="rounded-xl bg-electric/15 p-3 text-electric">{icon}</div>
    <div className="min-w-0"><p className="text-sm text-slate-500 dark:text-slate-400">{label}</p><p className="truncate text-2xl font-extrabold">{value}</p></div></div>
)

export default function Dashboard() {
  const counts = useLoader(fetchCounts)
  useRealtime(['teams', 'events', 'scores'], counts.reload)
  const { rows, loading, error, reload } = useLeaderboard()
  const { scores } = useRecentScores(5)
  const c = counts.data
  const first = rows.find(r => r.completed_events > 0)
  return (
    <>
      <PageTitle title="Tableau de bord" subtitle="Vue d'ensemble du concours">
        <Link to="/live" target="_blank" className="btn-primary"><Monitor className="h-4 w-4" />Ouvrir l'affichage public</Link>
      </PageTitle>
      {(error || counts.error) && <ErrorBox message={(error || counts.error)!} onRetry={() => { reload(); counts.reload() }} />}
      {loading || !c ? <Spinner /> : (
        <>
          <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <Stat icon={<Users />} label="Équipes" value={c.teams} />
            <Stat icon={<CalendarCheck />} label="Épreuves" value={c.events} />
            <Stat icon={<ClipboardList />} label="Scores enregistrés" value={c.scores} />
            <Stat icon={<UserCheck />} label="Équipes ayant participé" value={rows.filter(r => r.completed_events > 0).length} />
            <Stat icon={<Crown className="text-gold" />} label="En tête" value={first?.name ?? '—'} />
          </div>
          <div className="grid gap-6 xl:grid-cols-2">
            <section><h2 className="mb-3 text-lg font-bold">Aperçu du classement</h2><RankTable rows={rows.slice(0, 5)} />
              <Link to="/ranking" className="mt-2 inline-block text-sm text-electric hover:underline">Voir le classement complet</Link></section>
            <section><h2 className="mb-3 text-lg font-bold">Dernières saisies</h2>
              <ul className="card space-y-3">{scores.length === 0 && <li className="text-sm text-slate-500">Aucune saisie pour le moment.</li>}
                {scores.map(s => <li key={s.id} className="flex items-center justify-between gap-3 text-sm">
                  <span className="min-w-0 truncate"><span className="mr-2 inline-block h-3 w-3 rounded-full align-middle" style={{ background: s.teams?.color }} /><b>{s.teams?.name}</b> · {s.events?.name}</span>
                  <span className="shrink-0 text-right"><b className="text-base">{s.score}</b><span className="block text-xs text-slate-500">{fmtDate(s.updated_at)}</span></span></li>)}</ul></section>
          </div>
        </>
      )}
    </>
  )
}
