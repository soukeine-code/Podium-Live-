import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Crown, WifiOff } from 'lucide-react'
import { useLeaderboard } from '../hooks/useLeaderboard'
import { useEvents } from '../hooks/useEvents'
import { fmtTime, medalColor, tiedPositions } from '../utils/calculations'
import type { LeaderRow } from '../types'

function PodiumCard({ r, h }: { r: LeaderRow; h: string }) {
  const mc = medalColor(r.rank_position) ?? '#CD7F32'
  const first = r.rank_position === 1
  return (
    <motion.div layout transition={{ type: 'spring', stiffness: 300, damping: 32 }}
      className={`relative flex w-full flex-col items-center justify-end rounded-3xl border-2 px-4 pb-6 text-center ${h}`}
      style={{ borderColor: mc, background: `linear-gradient(180deg, ${mc}22, ${mc}08)`, boxShadow: first ? `0 0 80px ${mc}55` : undefined }}>
      {first && <Crown className="absolute -top-9 h-14 w-14" style={{ color: mc }} />}
      <span className="text-7xl font-extrabold" style={{ color: mc }}>{r.rank_position}</span>
      <span className="mt-1 h-1.5 w-16 rounded-full" style={{ background: r.color }} />
      <p className="mt-3 max-w-full truncate text-3xl font-extrabold">{r.name}</p>
      <p className="max-w-full truncate text-lg text-slate-300">{r.school}</p>
      <p className="mt-3 text-6xl font-extrabold tabular-nums" style={{ color: mc }}>{r.total_score}<span className="ml-2 text-xl font-semibold text-slate-400">pts</span></p>
    </motion.div>
  )
}

export default function Live() {
  const { rows, loading, error, updatedAt } = useLeaderboard()
  const { events } = useEvents()
  const [now, setNow] = useState(new Date())

  // Mise à l'échelle pour écrans Full HD et 4K (tout le design est en rem)
  useEffect(() => {
    const prev = document.documentElement.style.fontSize
    document.documentElement.style.fontSize = 'clamp(14px, 0.85vw, 40px)'
    document.documentElement.classList.add('dark')
    return () => { document.documentElement.style.fontSize = prev }
  }, [])
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t) }, [])
  const toggleFs = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {})
  useEffect(() => { const k = (e: KeyboardEvent) => e.key.toLowerCase() === 'f' && toggleFs(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [])

  const active = events.find(e => e.status === 'active')
  const ranked = rows.filter(r => r.completed_events > 0)
  const list = ranked.length ? ranked : rows
  const top = list.slice(0, 3)
  const rest = list.slice(3)
  const ties = tiedPositions(list)
  const [p1, p2, p3] = top
  const layout: [LeaderRow | undefined, string][] = [[p2, 'h-[22rem]'], [p1, 'h-[28rem]'], [p3, 'h-[19rem]']]

  return (
    <div className="min-h-screen bg-gradient-to-b from-navy via-[#0b1220] to-black p-[2.5rem] text-white">
      <header className="mb-14 flex items-start justify-between">
        <div>
          <h1 className="text-6xl font-extrabold tracking-tight">PODIUM <span className="text-gold">LIVE</span></h1>
          <p className="mt-2 text-2xl font-semibold tracking-widest text-slate-300">CLASSEMENT GÉNÉRAL</p>
        </div>
        <div className="text-right" onDoubleClick={toggleFs}>
          <p className="text-5xl font-bold tabular-nums">{fmtTime(now)}</p>
          {active && <p className="mt-2 text-xl text-emerald-300">Épreuve {active.order_index} en cours : {active.name}</p>}
        </div>
      </header>

      {loading ? <p className="mt-32 text-center text-3xl text-slate-400">Chargement du classement…</p>
        : list.length === 0 ? <p className="mt-32 text-center text-4xl font-bold text-slate-300">En attente des premières équipes</p>
        : (
        <>
          <section aria-label="Podium" className={`mx-auto flex max-w-6xl items-end justify-center gap-6 ${top.length === 1 ? 'max-w-2xl' : ''}`}>
            {layout.map(([r, h], i) => r ? <div key={r.team_id} className="flex-1"><PodiumCard r={r} h={h} /></div> : top.length >= 2 ? <div key={i} className="flex-1" /> : null)}
          </section>

          {rest.length > 0 && (
            <section aria-label="Autres équipes" className="mx-auto mt-14 max-w-6xl overflow-hidden rounded-3xl border border-white/10 bg-white/5">
              {rest.map(r => (
                <motion.div layout transition={{ type: 'spring', stiffness: 300, damping: 32 }} key={r.team_id} className="grid grid-cols-[6rem_1fr_10rem_9rem] items-center gap-4 border-b border-white/5 px-8 py-4 last:border-0">
                  <span className="text-3xl font-extrabold text-slate-300">{r.rank_position}{ties.has(r.rank_position) && <small className="ml-1 text-sm font-medium text-slate-500">ex æ.</small>}</span>
                  <span className="flex min-w-0 items-center gap-4"><span className="h-10 w-2 shrink-0 rounded-full" style={{ background: r.color }} />
                    <span className="min-w-0"><span className="block truncate text-2xl font-bold">{r.name}</span><span className="block truncate text-base text-slate-400">{r.school}</span></span></span>
                  <span className="text-right text-lg text-slate-400">{r.completed_events} épreuve{r.completed_events > 1 ? 's' : ''}</span>
                  <span className="text-right text-4xl font-extrabold tabular-nums">{r.total_score}</span>
                </motion.div>
              ))}
            </section>
          )}
        </>
      )}
      <footer className="mt-10 flex items-center justify-center gap-3 text-lg text-slate-400">
        {error ? <><WifiOff className="h-5 w-5 text-amber-400" />Connexion perdue, reconnexion automatique…</> : <><span className="h-3 w-3 animate-pulse rounded-full bg-emerald-400" />Dernière mise à jour : {updatedAt ? fmtTime(updatedAt) : '—'}</>}
      </footer>
    </div>
  )
}
