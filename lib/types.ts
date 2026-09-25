import type { Database } from './database.types'

export type Profile = Database['public']['Tables']['profiles']['Row']
export type MatchReport = Database['public']['Tables']['match_reports']['Row']
export type MatchReportInsert = Database['public']['Tables']['match_reports']['Insert']