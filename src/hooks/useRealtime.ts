import { useEffect, useRef } from 'react'
import { supabase } from '../services/supabase'

/**
 * Abonnement Realtime ciblé sur quelques tables.
 * - Regroupe (debounce) les rafales d'évènements en un seul rechargement.
 * - Recharge aussi à la (re)connexion pour rattraper les évènements manqués.
 * - Nettoie le canal au démontage.
 */
export function useRealtime(tables: string[], onChange: () => void) {
  const cb = useRef(onChange)
  cb.current = onChange
  const key = tables.join(',')
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const fire = () => { clearTimeout(timer); timer = setTimeout(() => cb.current(), 150) }
    const ch = supabase.channel(`rt-${key}-${Math.random().toString(36).slice(2)}`)
    key.split(',').forEach(table => ch.on('postgres_changes', { event: '*', schema: 'public', table }, fire))
    ch.subscribe(status => { if (status === 'SUBSCRIBED') fire() })
    window.addEventListener('online', fire)
    return () => { clearTimeout(timer); window.removeEventListener('online', fire); supabase.removeChannel(ch) }
  }, [key])
}
