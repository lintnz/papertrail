import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../auth'
import {
  createDocument,
  documentTitle,
  updateDocument,
  type DocKind,
  type SavedDocument,
} from '../documents'
import SaveDialog from './SaveDialog'

type Props = {
  kind: DocKind
  data: unknown
  docId: string | null
  docTitle: string
  fallbackTitle: string
  onSaved: (doc: SavedDocument) => void
}

export default function AccountSave({
  kind,
  data,
  docId,
  docTitle,
  fallbackTitle,
  onSaved,
}: Props) {
  const { configured, loading, user } = useAuth()
  const { pathname, search } = useLocation()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [savedAt, setSavedAt] = useState('')

  if (!configured || loading) return null

  if (!user) {
    const next = encodeURIComponent(`${pathname}${search}`)
    return (
      <Link to={`/login?next=${next}`} className="btn btn-ghost btn-sm">
        Save to account
      </Link>
    )
  }

  const save = async (value: string) => {
    setBusy(true)
    setError('')
    try {
      const title = documentTitle(value, fallbackTitle)
      const doc = docId
        ? await updateDocument(docId, { title, data })
        : await createDocument({ kind, title, data })
      onSaved(doc)
      setSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
      setOpen(false)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button
        className="btn btn-ghost btn-sm"
        onClick={() => {
          setError('')
          setOpen(true)
        }}
        disabled={busy}
        title={docId ? 'Update the copy in your account' : 'Save this document to your account'}
      >
        {busy ? 'Saving…' : docId ? 'Save' : 'Save to account'}
      </button>
      {savedAt && <span className="save-state">Account saved {savedAt}</span>}
      {open && (
        <SaveDialog
          title={docId ? 'Save changes' : 'Save to your account'}
          confirmLabel={docId ? 'Save changes' : 'Save document'}
          initialValue={docTitle || fallbackTitle}
          busy={busy}
          error={error}
          onCancel={() => setOpen(false)}
          onConfirm={(value) => void save(value)}
        />
      )}
    </>
  )
}
