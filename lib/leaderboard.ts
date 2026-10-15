export interface LeaderboardEntry {
  teamNumber: number
  bestScore: number
}

export function formatOrdinalRank(rank: number): string {
  const lastTwoDigits = rank % 100
  if (lastTwoDigits >= 11 && lastTwoDigits <= 13) return `${rank}th`

  switch (rank % 10) {
    case 1:
      return `${rank}st`
    case 2:
      return `${rank}nd`
    case 3:
      return `${rank}rd`
    default:
      return `${rank}th`
  }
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
