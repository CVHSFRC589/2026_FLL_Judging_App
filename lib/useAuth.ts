import { useEffect, useState } from 'react'
import { AppState, Platform } from 'react-native'
import { supabase, supabaseConfigurationError } from './supabase'
import type { Session } from '@supabase/supabase-js'

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(!!supabase)
  const [error, setError] = useState<string | null>(supabaseConfigurationError)

  useEffect(() => {
    if (!supabase) return

    const client = supabase
    let active = true
    let receivedAuthEvent = false

    const { data: listener } = client.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return
      receivedAuthEvent = true
      setSession(nextSession)
      setError(null)
      setLoading(false)
    })

    // A delayed storage read must not overwrite a newer sign-in/sign-out event.
    client.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active || receivedAuthEvent) return
      setSession(data.session)
      setError(sessionError?.message ?? null)
      setLoading(false)
    }).catch((sessionError: unknown) => {
      if (!active || receivedAuthEvent) return
      setError(sessionError instanceof Error ? sessionError.message : 'Unable to restore your session. Please log in again.')
      setLoading(false)
    })

    const refreshForState = (state: string) => {
      if (state === 'active') client.auth.startAutoRefresh()
      else client.auth.stopAutoRefresh()
    }
    const appStateListener = Platform.OS !== 'web'
      ? AppState.addEventListener('change', refreshForState)
      : null
    if (Platform.OS !== 'web') refreshForState(AppState.currentState)

    return () => {
      active = false
      listener.subscription.unsubscribe()
      appStateListener?.remove()
      if (Platform.OS !== 'web') client.auth.stopAutoRefresh()
    }
  }, [])

  return { session, loading, error }
}
