import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// Vite inlines these at build time. The anon key is public by design: every
// read and write is checked against row-level security in the database.
const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

/** False when the build has no Supabase project, so the account UI stays off. */
export const isSupabaseConfigured = Boolean(url && anonKey)

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url as string, anonKey as string, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null

/** Where Supabase sends people after they confirm an email. */
export function appUrl(path = ''): string {
  return `${window.location.origin}${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`
}

export function requireSupabase(): SupabaseClient {
  if (!supabase) throw new Error('Accounts are not configured in this build.')
  return supabase
}
