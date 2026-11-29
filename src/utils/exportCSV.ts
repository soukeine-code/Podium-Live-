import type { LeaderRow } from '../types'
const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`
/** Export UTF-8 (avec BOM pour Excel) du classement général */
export function exportLeaderboardCSV(rows: LeaderRow[]) {
  const head = ['Position', 'Équipe', 'École', 'Total des points', 'Moyenne', "Nombre d'épreuves"]
  const lines = rows.map(r => [r.rank_position, r.name, r.school, r.total_score, String(r.average_score).replace('.', ','), r.completed_events].map(esc).join(';'))
  const blob = new Blob(['\uFEFF' + [head.map(esc).join(';'), ...lines].join('\r\n')], { type: 'text/csv;charset=utf-8;' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `classement-podium-live-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(a.href)
}
