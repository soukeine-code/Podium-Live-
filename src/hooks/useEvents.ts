import { listEvents } from '../services/eventService'
import { useLoader } from './useLoader'
import { useRealtime } from './useRealtime'
export function useEvents() {
  const l = useLoader(listEvents)
  useRealtime(['events'], l.reload)
  return { events: l.data ?? [], loading: l.loading, error: l.error, reload: l.reload }
}
