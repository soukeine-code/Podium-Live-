import type { LeaderRow } from '../types'
/** Positions partagées par plusieurs équipes (ex æquo) */
export function tiedPositions(rows: LeaderRow[]): Set<number> {
  const seen = new Map<number, number>()
  rows.forEach(r => seen.set(r.rank_position, (seen.get(r.rank_position) ?? 0) + 1))
  return new Set([...seen.entries()].filter(([, n]) => n > 1).map(([p]) => p))
}
export const fmtDate = (d: string | Date) => new Date(d).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'medium' })
export const fmtTime = (d: Date) => d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
export const medalColor = (pos: number) => (pos === 1 ? '#F5C451' : pos === 2 ? '#C0C7D1' : pos === 3 ? '#CD7F32' : undefined)
