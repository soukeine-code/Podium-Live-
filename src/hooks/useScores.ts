import { listRecentScores } from '../services/scoreService'
import { useLoader } from './useLoader'
import { useRealtime } from './useRealtime'
export function useRecentScores(limit = 15) {
  const l = useLoader(() => listRecentScores(limit), [limit])
  useRealtime(['scores'], l.reload)
  return { scores: l.data ?? [], loading: l.loading, error: l.error, reload: l.reload }
}
