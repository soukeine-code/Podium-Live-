import { supabase } from './supabase'
import type { EventItem, EventStatus } from '../types'

export async function listEvents() {
  const { data, error } = await supabase.from('events').select('*').order('order_index')
  if (error) throw error
  return (data ?? []) as EventItem[]
}
export async function createEvent(e: { name: string; description: string }, nextIndex: number) {
  const { error } = await supabase.from('events').insert({ name: e.name.trim(), description: e.description.trim() || null, order_index: nextIndex })
  if (error) throw error
}
export async function updateEvent(id: string, e: { name: string; description: string }) {
  const { error } = await supabase.from('events').update({ name: e.name.trim(), description: e.description.trim() || null }).eq('id', id)
  if (error) throw error
}
export async function setEventStatus(id: string, status: EventStatus) {
  const { error } = await supabase.from('events').update({ status }).eq('id', id)
  if (error) throw error
}
export async function swapOrder(a: EventItem, b: EventItem) {
  const r1 = await supabase.from('events').update({ order_index: b.order_index }).eq('id', a.id)
  if (r1.error) throw r1.error
  const r2 = await supabase.from('events').update({ order_index: a.order_index }).eq('id', b.id)
  if (r2.error) throw r2.error
}
export async function deleteEvent(id: string) {
  const { error } = await supabase.from('events').delete().eq('id', id)
  if (error) throw error
}
