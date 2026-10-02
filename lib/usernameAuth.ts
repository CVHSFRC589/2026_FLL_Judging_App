import { getSupabaseClient, getSupabaseAuthSettings } from './supabase'

// Supabase's password provider requires an email-shaped ID. These reserved-domain
// IDs are generated from usernames; they are not contact addresses or mailboxes.
const ACCOUNT_DOMAIN = 'accounts.fll.invalid'

export function normalizeUsername(username: string) {
  const normalized = username.trim().toLowerCase()
  if (!/^[a-z0-9_-]{3,32}$/.test(normalized)) {
    throw new Error('Use a username with 3–32 letters, numbers, underscores, or hyphens.')
  }
  return normalized
}

export function usernameIdentifier(username: string) {
  return `${normalizeUsername(username)}@${ACCOUNT_DOMAIN}`
}

export async function signInWithUsername(username: string, password: string) {
  const { data, error } = await getSupabaseClient().auth.signInWithPassword({
    email: usernameIdentifier(username),
    password,
  })
  if (error) throw error
  return data
}

export async function signUpWithUsername(name: string, username: string, password: string) {
  const normalized = normalizeUsername(username)
  if (!name.trim()) throw new Error('Enter your name.')
  if (password.length < 6) throw new Error('Use a password with at least 6 characters.')

  // Fail before signup if confirmations are enabled, so no email is ever sent
  // and no unusable, unconfirmed username account is created.
  const settings = await getSupabaseAuthSettings()
  if (settings.mailer_autoconfirm !== true) {
    throw new Error('Username signup is not enabled yet. Ask the app administrator to finish account setup.')
  }
  if (!settings.external?.email || settings.disable_signup) {
    throw new Error('Account signup is currently unavailable.')
  }

  const { data, error } = await getSupabaseClient().auth.signUp({
    email: usernameIdentifier(normalized),
    password,
    options: { data: { name: name.trim(), username: normalized } },
  })
  if (error) {
    if (error.code === 'user_already_exists' || error.code === 'email_exists') {
      throw new Error('That username is already taken. Choose another username.')
    }
    throw error
  }
  if (!data.session) {
    throw new Error('Unable to sign in after signup. Please try logging in with your username and password.')
  }
  return data
}
