import { motion } from 'framer-motion'
import { Medal } from 'lucide-react'
import type { LeaderRow } from '../../types'
import { medalColor, tiedPositions } from '../../utils/calculations'

/** Classement animé : les lignes glissent vers leur nouvelle position */
export function RankTable({ rows }: { rows: LeaderRow[] }) {
  const ties = tiedPositions(rows)
  return (
    <div role="table" aria-label="Classement général" className="card overflow-hidden !p-0">
      <div role="row" className="grid grid-cols-[3.5rem_1fr_4rem_4rem_5rem] gap-2 border-b border-slate-200 px-4 py-2 text-xs font-semibold text-slate-500 dark:border-white/10 sm:grid-cols-[3.5rem_1fr_6rem_6rem_6rem]">
        <span role="columnheader">Rang</span><span role="columnheader">Équipe</span><span role="columnheader" className="text-right">Épreuves</span><span role="columnheader" className="text-right">Moyenne</span><span role="columnheader" className="text-right">Total</span>
      </div>
      {rows.map(r => {
        const mc = medalColor(r.rank_position)
        return (
          <motion.div layout transition={{ type: 'spring', stiffness: 350, damping: 35 }} role="row" key={r.team_id}
            className="grid grid-cols-[3.5rem_1fr_4rem_4rem_5rem] items-center gap-2 border-b border-slate-100 px-4 py-3 last:border-0 dark:border-white/5 sm:grid-cols-[3.5rem_1fr_6rem_6rem_6rem]"
            style={mc ? { background: `${mc}1A` } : undefined}>
            <span role="cell" className="flex items-center gap-1 font-bold" style={{ color: mc }}>
              {mc && <Medal className="h-5 w-5" aria-label={`Médaille position ${r.rank_position}`} />}{r.rank_position}{ties.has(r.rank_position) && <span className="text-[10px] font-medium text-slate-500">ex æ.</span>}
            </span>
            <span role="cell" className="flex min-w-0 items-center gap-3">
              <span className="h-8 w-1.5 shrink-0 rounded-full" style={{ background: r.color }} />
              <span className="min-w-0"><span className="block truncate font-semibold">{r.name}</span><span className="block truncate text-xs text-slate-500 dark:text-slate-400">{r.school}</span></span>
            </span>
            <span role="cell" className="text-right text-sm">{r.completed_events}</span>
            <span role="cell" className="text-right text-sm">{Number(r.average_score).toFixed(1)}</span>
            <span role="cell" className="text-right text-lg font-extrabold">{r.total_score}</span>
          </motion.div>
        )
      })}
    </div>
  )
}
