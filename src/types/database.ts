export type EventStatus = 'pending' | 'active' | 'completed'
export interface Team { id: string; name: string; school: string; color: string; created_at: string; updated_at: string }
export interface EventItem { id: string; name: string; description: string | null; order_index: number; status: EventStatus; created_at: string }
export interface Score { id: string; team_id: string; event_id: string; score: number; created_at: string; updated_at: string }
export interface RecentScore extends Score { teams: { name: string; color: string } | null; events: { name: string } | null }
export interface LeaderRow { team_id: string; name: string; school: string; color: string; total_score: number; average_score: number; completed_events: number; rank_position: number }
