import { fetchLeaderboard } from '../services/scoreService'
import { useLoader } from './useLoader'
import { useRealtime } from './useRealtime'
export function useLeaderboard() {
  const l = useLoader(fetchLeaderboard)
  useRealtime(['scores', 'teams'], l.reload)
  return { rows: l.data ?? [], loading: l.loading, error: l.error, updatedAt: l.updatedAt, reload: l.reload }
}
