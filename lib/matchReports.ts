// lib/matchReports.ts
import { supabase } from './supabase'
import type { Database } from './database.types'

type MatchReportInsert = Database['public']['Tables']['match_reports']['Insert']

export async function createMatchReport(report: MatchReportInsert) {
  return supabase.from('match_reports').insert(report).select().single()
}

export async function getMatchReports(teamNumber?: number) {
  const query = supabase.from('match_reports').select('*')
  return teamNumber ? query.eq('team_number', teamNumber) : query
}