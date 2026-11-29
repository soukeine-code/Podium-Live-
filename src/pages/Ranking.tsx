import { useEffect, useState } from 'react'
import { Download, Search } from 'lucide-react'
import { useLeaderboard } from '../hooks/useLeaderboard'
import { RankTable } from '../components/ranking/RankTable'
import { Empty, ErrorBox, PageTitle, Spinner } from '../components/ui/States'
import { exportLeaderboardCSV } from '../utils/exportCSV'

const PER_PAGE = 25

export default function Ranking() {
  const { rows, loading, error, reload } = useLeaderboard()
  const [q, setQ] = useState('')
  const [page, setPage] = useState(0)
  useEffect(() => setPage(0), [q])
  const s = q.trim().toLowerCase()
  const filtered = s ? rows.filter(r => r.name.toLowerCase().includes(s) || r.school.toLowerCase().includes(s)) : rows
  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  const slice = filtered.slice(page * PER_PAGE, (page + 1) * PER_PAGE)
  return (
    <>
      <PageTitle title="Classement général" subtitle="Mis à jour en temps réel">
        <button className="btn-ghost" disabled={!rows.length} onClick={() => exportLeaderboardCSV(rows)}><Download className="h-4 w-4" />Exporter en CSV</button>
      </PageTitle>
      <div className="relative mb-4 max-w-md"><Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <label htmlFor="rq" className="sr-only">Rechercher</label><input id="rq" className="input pl-9" placeholder="Rechercher une équipe ou une école…" value={q} onChange={e => setQ(e.target.value)} /></div>
      {error && <ErrorBox message={error} onRetry={reload} />}
      {loading ? <Spinner /> : filtered.length === 0 ? <Empty title="Aucune équipe à afficher" /> : <RankTable rows={slice} />}
      {pages > 1 && <div className="mt-6 flex items-center justify-center gap-3 text-sm">
        <button className="btn-ghost" disabled={page === 0} onClick={() => setPage(p => p - 1)}>Précédent</button><span>Page {page + 1} / {pages}</span>
        <button className="btn-ghost" disabled={page + 1 >= pages} onClick={() => setPage(p => p + 1)}>Suivant</button></div>}
    </>
  )
}
