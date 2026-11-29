import { supabase } from './supabase'
import type { Team } from '../types'

export const PAGE_SIZE = 12
export type TeamInput = { name: string; school: string; color: string }

/** Liste paginée + recherche côté serveur (nom ou école) */
export async function listTeams(search: string, page: number) {
  const from = page * PAGE_SIZE
  let q = supabase.from('teams').select('*', { count: 'exact' }).order('name').range(from, from + PAGE_SIZE - 1)
  const s = search.trim().replace(/[%,()]/g, ' ')
  if (s) q = q.or(`name.ilike.%${s}%,school.ilike.%${s}%`)
  const { data, count, error } = await q
  if (error) throw error
  return { teams: (data ?? []) as Team[], count: count ?? 0 }
}
/** Liste légère pour les sélecteurs */
export async function listTeamOptions() {
  const { data, error } = await supabase.from('teams').select('id,name,color').order('name')
  if (error) throw error
  return (data ?? []) as Pick<Team, 'id' | 'name' | 'color'>[]
}
export async function createTeam(t: TeamInput) {
  const { error } = await supabase.from('teams').insert({ ...t, name: t.name.trim(), school: t.school.trim() })
  if (error) throw error
}
export async function updateTeam(id: string, t: TeamInput) {
  const { error } = await supabase.from('teams').update({ ...t, name: t.name.trim(), school: t.school.trim() }).eq('id', id)
  if (error) throw error
}
export async function deleteTeam(id: string) {
  const { error } = await supabase.from('teams').delete().eq('id', id)
  if (error) throw error
}
