import { getSupabaseClient } from './supabase'
import { createMatchReport, getMatchReport } from './matchReports'
import type { MatchReport, MatchReportInsert } from './types'

export interface SubmissionTestInput {
  teamNumber: string
  round: string
  mission01: 0 | 1 | 2
  seeds: number
  precisionTokens: number
}

export interface SubmissionTestResult {
  savedReport: MatchReport
  verifiedReport: MatchReport | null
  verificationError: string | null
}

export function submissionErrorMessage(error: unknown): string {
  if (!error || typeof error !== 'object') return 'Unable to reach Supabase. Please check your connection.'
  const message = 'message' in error && typeof error.message === 'string' ? error.message : 'The request failed.'
  const code = 'code' in error && typeof error.code === 'string' ? error.code : null
  const explanation = code === '42501'
    ? 'Supabase denied this request. Check the account role and table permissions.'
    : code === '23503'
      ? 'A required profile or related record is missing.'
      : code === '23505'
        ? 'A report with the same unique values already exists. Choose a different team or round.'
        : code === '23514'
          ? 'A value does not meet the database rules.'
          : null
  return [explanation, code ? `${message} (${code})` : message].filter(Boolean).join(' ')
}

function positiveInteger(value: string, label: string) {
  const trimmed = value.trim()
  const number = Number(trimmed)
  if (!/^\d+$/.test(trimmed) || !Number.isSafeInteger(number) || number < 1 || number > 2147483647) {
    throw new Error(`Enter a positive whole number for ${label}.`)
  }
  return number
}

export function buildTestMatchReport(input: SubmissionTestInput): Omit<MatchReportInsert, 'scorer_id'> {
  const team_number = positiveInteger(input.teamNumber, 'team number')
  const round = positiveInteger(input.round, 'round')
  if (![0, 1, 2].includes(input.mission01) || !Number.isInteger(input.seeds) || input.seeds < 0 || input.seeds > 3 ||
      !Number.isInteger(input.precisionTokens) || input.precisionTokens < 0 || input.precisionTokens > 6) {
    throw new Error('Choose valid mission values and precision tokens.')
  }
  return { team_number, round, mission_01: input.mission01, mission_02: input.seeds, precision_tokens_remaining: input.precisionTokens }
}

export async function checkSubmissionConnection() {
  const { data, error } = await getSupabaseClient().from('match_reports').select('id').limit(1)
  if (error) throw error
  return (data ?? []).length
}

export async function getSubmissionProfile(userId: string, signal: AbortSignal) {
  const { data, error } = await getSupabaseClient().from('profiles')
    .select('id, username, role').eq('id', userId).abortSignal(signal).maybeSingle()
  if (error) throw error
  return data
}

export async function verifyTestMatchReport(savedReport: MatchReport): Promise<SubmissionTestResult> {
  try {
    const { data, error } = await getMatchReport(savedReport.id)
    if (error) throw error
    if (!data || data.id !== savedReport.id || data.scorer_id !== savedReport.scorer_id ||
        data.team_number !== savedReport.team_number || data.round !== savedReport.round ||
        data.mission_01 !== savedReport.mission_01 || data.mission_02 !== savedReport.mission_02 ||
        data.precision_tokens_remaining !== savedReport.precision_tokens_remaining || data.score !== savedReport.score) {
      throw new Error('The saved report could not be matched to the submitted values.')
    }
    return { savedReport, verifiedReport: data, verificationError: null }
  } catch (error) {
    // The write succeeded. Keep the ID so verification can be retried without
    // inserting another report when a SELECT policy or network request fails.
    return { savedReport, verifiedReport: null, verificationError: submissionErrorMessage(error) }
  }
}

export async function submitTestMatchReport(input: SubmissionTestInput): Promise<SubmissionTestResult> {
  const report = buildTestMatchReport(input)
  const { data: { user }, error: authError } = await getSupabaseClient().auth.getUser()
  if (authError) throw authError
  if (!user) throw new Error('Log in with a username and password before submitting a report.')
  const { data, error } = await createMatchReport({ ...report, scorer_id: user.id })
  if (error) throw error
  if (!data) throw new Error('Supabase did not return a saved report. Check the table before trying again.')
  return verifyTestMatchReport(data)
}
