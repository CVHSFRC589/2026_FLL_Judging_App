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
