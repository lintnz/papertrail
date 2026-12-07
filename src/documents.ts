import { requireSupabase } from './supabase'

export type DocKind = 'resume' | 'letter'

export type SavedDocument<Data = unknown> = {
  id: string
  kind: DocKind
  title: string
  data: Data
  created_at: string
  updated_at: string
}

const COLUMNS = 'id, kind, title, data, created_at, updated_at'

function readable(message: string): string {
  if (/row-level security|permission denied/i.test(message)) {
    return 'That document is not available on this account. Sign in again and retry.'
  }
  if (/failed to fetch|network/i.test(message)) {
    return 'Could not reach the database. Check your connection and try again.'
  }
  if (/duplicate key/i.test(message)) {
    return 'That document was saved twice. Reload the page and try again.'
  }
  return message
}

export async function listDocuments(): Promise<SavedDocument[]> {
  const { data, error } = await requireSupabase()
    .from('documents')
    .select(COLUMNS)
    .order('updated_at', { ascending: false })

  if (error) throw new Error(readable(error.message))
  return (data ?? []) as SavedDocument[]
}

export async function getDocument<Data = unknown>(id: string): Promise<SavedDocument<Data> | null> {
  const { data, error } = await requireSupabase()
    .from('documents')
    .select(COLUMNS)
    .eq('id', id)
    .maybeSingle()

  if (error) throw new Error(readable(error.message))
  return (data as SavedDocument<Data> | null) ?? null
}

export async function createDocument<Data>(input: {
  kind: DocKind
  title: string
  data: Data
}): Promise<SavedDocument<Data>> {
  const db = requireSupabase()

  // The owner comes from the verified session, never from the form.
  const { data: auth, error: authError } = await db.auth.getUser()
  if (authError) throw new Error(readable(authError.message))
  if (!auth.user) throw new Error('Sign in before saving to your account.')

  const { data, error } = await db
    .from('documents')
    .insert({
      user_id: auth.user.id,
      kind: input.kind,
      title: input.title,
      data: input.data,
    })
    .select(COLUMNS)
    .single()

  if (error) throw new Error(readable(error.message))
  return data as SavedDocument<Data>
}

export async function updateDocument<Data>(
  id: string,
  patch: { title?: string; data?: Data },
): Promise<SavedDocument<Data>> {
  const { data, error } = await requireSupabase()
    .from('documents')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select(COLUMNS)
    .single()

  if (error) throw new Error(readable(error.message))
  return data as SavedDocument<Data>
}

export async function deleteDocument(id: string): Promise<void> {
  const { error } = await requireSupabase().from('documents').delete().eq('id', id)
  if (error) throw new Error(readable(error.message))
}

export function documentTitle(title: string, fallback: string): string {
  const clean = title.trim().replace(/\s+/g, ' ')
  return (clean || fallback).slice(0, 120)
}
