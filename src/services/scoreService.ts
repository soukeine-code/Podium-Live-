import { supabase } from './supabase'
import type { LeaderRow, RecentScore, Score } from '../types'

const SELECT = 'id,team_id,event_id,score,created_at,updated_at,teams(name,color),events(name)'

export async function listRecentScores(limit = 15) {
  const { data, error } = await supabase.from('scores').select(SELECT).order('updated_at', { ascending: false }).limit(limit)
  if (error) throw error
  return (data ?? []) as unknown as RecentScore[]
}
export async function listAllScores() {
  const { data, error } = await supabase.from('scores').select('team_id,event_id,score')
  if (error) throw error
  return (data ?? []) as Pick<Score, 'team_id' | 'event_id' | 'score'>[]
}
/** Insère un score. L'unicité (équipe, épreuve) est garantie par PostgreSQL. */
export async function insertScore(team_id: string, event_id: string, score: number): Promise<'ok' | 'duplicate'> {
  const { error } = await supabase.from('scores').insert({ team_id, event_id, score })
  if (!error) return 'ok'
  if (error.code === '23505') return 'duplicate'
  throw error
}
export async function getScore(team_id: string, event_id: string) {
  const { data, error } = await supabase.from('scores').select('id,score').eq('team_id', team_id).eq('event_id', event_id).maybeSingle()
  if (error) throw error
  return data as { id: string; score: number } | null
}
export async function updateScore(id: string, score: number) {
  const { error } = await supabase.from('scores').update({ score }).eq('id', id)
  if (error) throw error
}
export async function fetchLeaderboard() {
  const { data, error } = await supabase.from('leaderboard').select('*').order('rank_position').order('name')
  if (error) throw error
  return (data ?? []) as LeaderRow[]
}
export async function fetchCounts() {
  const c = (t: string) => supabase.from(t).select('*', { count: 'exact', head: true })
  const [teams, events, scores] = await Promise.all([c('teams'), c('events'), c('scores')])
  return { teams: teams.count ?? 0, events: events.count ?? 0, scores: scores.count ?? 0 }
}
