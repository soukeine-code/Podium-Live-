import { useCallback, useEffect, useRef, useState } from 'react'
import { errorMessage } from '../services/supabase'

/** Chargement générique avec états loading / error / date de mise à jour */
export function useLoader<T>(fetcher: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null)
  const f = useRef(fetcher)
  f.current = fetcher
  const reload = useCallback(async () => {
    try { setData(await f.current()); setError(null); setUpdatedAt(new Date()) }
    catch (e) { setError(errorMessage(e)) }
    finally { setLoading(false) }
  }, [])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { setLoading(true); reload() }, deps)
  return { data, loading, error, reload, updatedAt }
}
