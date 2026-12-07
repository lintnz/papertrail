import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { User } from '@supabase/supabase-js'
import { appUrl, isSupabaseConfigured, supabase } from './supabase'

const FRIENDLY: [RegExp, string][] = [
  [/invalid login credentials/i, 'That email and password do not match an account.'],
  [/email not confirmed/i, 'Confirm your email address first — check your inbox for the link.'],
  [/user already registered/i, 'An account with that email already exists. Sign in instead.'],
  [/password should be at least/i, 'Use a password of at least 8 characters.'],
  [/should be different from the old password/i, 'That is already your password — pick a different one.'],
  [/auth session missing|session missing/i, 'That reset link has expired. Request a new one.'],
  [/link is invalid or has expired|otp_expired/i, 'That link has expired. Request a new reset link.'],
  [/unable to validate email/i, 'That email address does not look right.'],
  [/rate limit|too many requests/i, 'Too many attempts just now. Wait a minute and try again.'],
  [/failed to fetch|network/i, 'Could not reach the account service. Check your connection and try again.'],
]

export function accountErrorMessage(message: string): string {
  for (const [pattern, friendly] of FRIENDLY) {
    if (pattern.test(message)) return friendly
  }
  return message
}

type SignInResult = { error: string | null }
type SignUpResult = { error: string | null; needsEmailConfirm: boolean }

type AuthValue = {
  configured: boolean
  loading: boolean
  user: User | null
  email: string | null
  signIn: (email: string, password: string) => Promise<SignInResult>
  signUp: (email: string, password: string) => Promise<SignUpResult>
  requestPasswordReset: (email: string) => Promise<SignInResult>
  updatePassword: (password: string) => Promise<SignInResult>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(Boolean(supabase))

  useEffect(() => {
    if (!supabase) return
    let alive = true

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!alive) return
        setUser(data.session?.user ?? null)
        setLoading(false)
      })
      .catch(() => {
        if (alive) setLoading(false)
      })

    // Keeps every open tab in step after sign in, sign out or a token refresh.
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!alive) return
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => {
      alive = false
      listener.subscription.unsubscribe()
    }
  }, [])

  const signIn = useCallback(async (email: string, password: string): Promise<SignInResult> => {
    if (!supabase) return { error: 'Accounts are not configured in this build.' }
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    return { error: error ? accountErrorMessage(error.message) : null }
  }, [])

  const signUp = useCallback(async (email: string, password: string): Promise<SignUpResult> => {
    if (!supabase) {
      return { error: 'Accounts are not configured in this build.', needsEmailConfirm: false }
    }
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo: appUrl() },
    })
    if (error) return { error: accountErrorMessage(error.message), needsEmailConfirm: false }
    // With email confirmation on, Supabase returns a user but no session.
    return { error: null, needsEmailConfirm: !data.session }
  }, [])

  const requestPasswordReset = useCallback(async (email: string): Promise<SignInResult> => {
    if (!supabase) return { error: 'Accounts are not configured in this build.' }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      // The email link lands on /reset-password, where the recovery session is
      // picked up and the new password is set.
      redirectTo: appUrl('reset-password'),
    })
    return { error: error ? accountErrorMessage(error.message) : null }
  }, [])

  const updatePassword = useCallback(async (password: string): Promise<SignInResult> => {
    if (!supabase) return { error: 'Accounts are not configured in this build.' }
    const { error } = await supabase.auth.updateUser({ password })
    return { error: error ? accountErrorMessage(error.message) : null }
  }, [])

  const signOut = useCallback(async () => {
    await supabase?.auth.signOut()
  }, [])

  const value = useMemo<AuthValue>(
    () => ({
      configured: isSupabaseConfigured,
      loading,
      user,
      email: user?.email ?? null,
      signIn,
      signUp,
      requestPasswordReset,
      updatePassword,
      signOut,
    }),
    [loading, user, signIn, signUp, requestPasswordReset, updatePassword, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}
