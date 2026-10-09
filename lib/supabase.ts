import 'react-native-url-polyfill/auto'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { createClient } from '@supabase/supabase-js'
import { Platform } from 'react-native'
import type { Database } from './database.types'

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim()
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
  process.env.EXPO_PUBLIC_SUPABASE_KEY?.trim()

function isValidProjectUrl(value: string) {
  try {
    const url = new URL(value)
    return (url.protocol === 'https:' || url.protocol === 'http:') && !!url.hostname
  } catch {
    return false
  }
}

export const supabaseConfigurationError =
  !supabaseUrl || !supabaseKey
    ? 'Supabase is not configured. Set EXPO_PUBLIC_SUPABASE_URL and a public key (EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY, EXPO_PUBLIC_SUPABASE_ANON_KEY, or EXPO_PUBLIC_SUPABASE_KEY) in .env, then restart Expo.'
    : !isValidProjectUrl(supabaseUrl)
      ? 'EXPO_PUBLIC_SUPABASE_URL must be an HTTP or HTTPS project URL. Update .env, then restart Expo.'
      : null

// Missing configuration must not prevent the temporary leaderboard screen opening.
export const supabase = !supabaseConfigurationError
  ? createClient<Database>(supabaseUrl!, supabaseKey!, {
      auth: {
        ...(Platform.OS !== 'web' ? { storage: AsyncStorage } : {}),
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: Platform.OS === 'web',
      },
    })
  : null

export function getSupabaseClient() {
  if (!supabase) throw new Error(supabaseConfigurationError!)
  return supabase
}

interface AuthSettings {
  mailer_autoconfirm?: boolean
  disable_signup?: boolean
  external?: { email?: boolean }
}

export async function getSupabaseAuthSettings(): Promise<AuthSettings> {
  getSupabaseClient()
  const response = await fetch(new URL('/auth/v1/settings', supabaseUrl!).toString(), {
    headers: { apikey: supabaseKey! },
  })
  if (!response.ok) throw new Error('Unable to check account setup. Please try again.')
  return response.json()
}
