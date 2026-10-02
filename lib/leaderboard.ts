import { getSupabaseClient } from './supabase'

export interface LeaderboardEntry {
  teamNumber: number
  bestScore: number
}

export function rankTeams(reports: { team_number: number; score: number }[]): LeaderboardEntry[] {
  const teams = new Map<number, number>()
  for (const report of reports) {
    const previousScore = teams.get(report.team_number)
    if (previousScore === undefined || report.score > previousScore) {
      teams.set(report.team_number, report.score)
    }
  }
  return Array.from(teams, ([teamNumber, bestScore]) => ({ teamNumber, bestScore }))
    .sort((a, b) => b.bestScore - a.bestScore || a.teamNumber - b.teamNumber)
}

export async function getLeaderboard(signal: AbortSignal): Promise<LeaderboardEntry[]> {
  const client = getSupabaseClient()
  const reports: { team_number: number; score: number }[] = []
  const pageSize = 500
  // Fetch every page rather than silently ranking only the first 1,000 reports.
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await client.from('match_reports')
      .select('team_number, score')
      .order('id', { ascending: true })
      .range(offset, offset + pageSize - 1)
      .abortSignal(signal)
    if (error) throw error
    reports.push(...data)
    if (data.length < pageSize) break
  }
  return rankTeams(reports)
}
