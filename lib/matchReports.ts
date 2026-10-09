// lib/matchReports.ts
import { getSupabaseClient } from './supabase'
import type { Database } from './database.types'

type MatchReportInsert = Database['public']['Tables']['match_reports']['Insert']

export async function createMatchReport(report: MatchReportInsert) {
  return getSupabaseClient().from('match_reports').insert(report).select().single()
}

export async function getMatchReports(teamNumber?: number) {
  const query = getSupabaseClient().from('match_reports').select('*')
  return teamNumber ? query.eq('team_number', teamNumber) : query
}

export async function getMatchReport(id: number) {
  return getSupabaseClient().from('match_reports').select('*').eq('id', id).single()
}
