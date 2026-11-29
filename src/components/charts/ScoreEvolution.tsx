import { useState } from 'react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { LeaderRow } from '../../types'

export interface EvolutionProps { data: Record<string, string | number | null>[]; teams: LeaderRow[] }

/** Courbes d'évolution des scores avec légende interactive (clic pour masquer/afficher) */
export function ScoreEvolution({ data, teams }: EvolutionProps) {
  const [hidden, setHidden] = useState<Set<string>>(new Set())
  const toggle = (id: string) => setHidden(h => { const n = new Set(h); n.has(id) ? n.delete(id) : n.add(id); return n })
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Légende interactive">
        {teams.map(t => (
          <button key={t.team_id} onClick={() => toggle(t.team_id)} aria-pressed={!hidden.has(t.team_id)}
            className={`flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold transition ${hidden.has(t.team_id) ? 'opacity-40' : ''} border-slate-300 dark:border-white/15`}>
            <span className="h-3 w-3 rounded-full" style={{ background: t.color }} />{t.name}</button>
        ))}
      </div>
      <div className="h-80 w-full">
        <ResponsiveContainer>
          <LineChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#64748b44" />
            <XAxis dataKey="event" stroke="#94a3b8" fontSize={12} /><YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={12} />
            <Tooltip contentStyle={{ background: '#101828', border: '1px solid #ffffff22', borderRadius: 12, color: '#fff' }} />
            {teams.map(t => !hidden.has(t.team_id) && <Line key={t.team_id} type="monotone" dataKey={t.name} stroke={t.color} strokeWidth={2.5} dot={{ r: 4 }} connectNulls isAnimationActive={false} />)}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
