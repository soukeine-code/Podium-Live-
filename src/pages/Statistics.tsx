import { useMemo } from 'react'
import { useLoader } from '../hooks/useLoader'
import { useRealtime } from '../hooks/useRealtime'
import { listEvents } from '../services/eventService'
import { fetchLeaderboard, listAllScores } from '../services/scoreService'
import { ScoreEvolution } from '../components/charts/ScoreEvolution'
import { EventBars, TotalsChart } from '../components/charts/BarCharts'
import { Empty, ErrorBox, PageTitle, Spinner } from '../components/ui/States'

const MAX_TEAMS = 12 // lisibilité des graphiques avec beaucoup d'équipes

export default function Statistics() {
  const q = useLoader(async () => {
    const [events, scores, board] = await Promise.all([listEvents(), listAllScores(), fetchLeaderboard()])
    return { events, scores, board }
  })
  useRealtime(['scores', 'events', 'teams'], q.reload)

  const view = useMemo(() => {
    if (!q.data) return null
    const { events, scores, board } = q.data
    const teams = board.slice(0, MAX_TEAMS)
    const byKey = new Map(scores.map(s => [`${s.team_id}|${s.event_id}`, s.score]))
    const evolution = events.map(e => {
      const row: Record<string, string | number | null> = { event: e.name }
      teams.forEach(t => { row[t.name] = byKey.get(`${t.team_id}|${e.id}`) ?? null })
      return row
    })
    const perEvent = events.map(e => {
      const vals = scores.filter(s => s.event_id === e.id).map(s => s.score)
      return { event: e.name, best: vals.length ? Math.max(...vals) : 0, avg: vals.length ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10 : 0 }
    })
    return { teams, evolution, perEvent, totals: teams.map(t => ({ name: t.name, total: t.total_score, color: t.color })) }
  }, [q.data])

  return (
    <>
      <PageTitle title="Statistiques" subtitle={`Données en temps réel (top ${MAX_TEAMS} équipes sur les graphiques)`} />
      {q.error && <ErrorBox message={q.error} onRetry={q.reload} />}
      {q.loading || !view ? <Spinner /> : view.perEvent.length === 0 || view.teams.length === 0 ? <Empty title="Pas encore de données">Créez des équipes et des épreuves, puis saisissez des scores.</Empty> : (
        <div className="grid gap-6 xl:grid-cols-2">
          <section className="card xl:col-span-2"><h2 className="mb-3 text-lg font-bold">Évolution des scores par équipe</h2><ScoreEvolution data={view.evolution} teams={view.teams} /></section>
          <section className="card"><h2 className="mb-3 text-lg font-bold">Scores totaux</h2><TotalsChart data={view.totals} /></section>
          <section className="card"><h2 className="mb-3 text-lg font-bold">Meilleure performance par épreuve</h2><EventBars data={view.perEvent} dataKey="best" name="Meilleur score" fill="#F5C451" /></section>
          <section className="card"><h2 className="mb-3 text-lg font-bold">Score moyen par épreuve</h2><EventBars data={view.perEvent} dataKey="avg" name="Score moyen" fill="#7C3AED" /></section>
        </div>
      )}
    </>
  )
}
