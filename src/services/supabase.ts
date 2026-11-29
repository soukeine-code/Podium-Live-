import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
export const isConfigured = Boolean(url && key)
export const supabase = createClient(url ?? 'http://localhost', key ?? 'missing', { realtime: { params: { eventsPerSecond: 10 } } })

/** Message d'erreur lisible pour l'utilisateur */
export function errorMessage(e: unknown): string {
  const err = e as { code?: string; message?: string } | null
  if (!err) return 'Erreur inconnue.'
  if (err.code === '23505') return 'Cet élément existe déjà.'
  if (err.code === '42501') return "Action refusée : connectez-vous en tant qu'organisateur."
  if (err.message?.includes('Failed to fetch')) return 'Connexion réseau impossible. Vérifiez votre connexion.'
  return err.message ?? 'Une erreur est survenue.'
}
