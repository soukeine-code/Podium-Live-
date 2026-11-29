import { listTeams } from '../services/teamService'
import { useLoader } from './useLoader'
import { useRealtime } from './useRealtime'
export function useTeams(search: string, page: number) {
  const l = useLoader(() => listTeams(search, page), [search, page])
  useRealtime(['teams'], l.reload)
  return { teams: l.data?.teams ?? [], count: l.data?.count ?? 0, loading: l.loading, error: l.error, reload: l.reload }
}
