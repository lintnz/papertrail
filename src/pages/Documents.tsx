import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth'
import {
  deleteDocument,
  listDocuments,
  updateDocument,
  type SavedDocument,
} from '../documents'

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function openPath(doc: SavedDocument): string {
  return doc.kind === 'resume' ? `/builder?doc=${doc.id}` : `/cover-letter?doc=${doc.id}`
}

export default function Documents() {
  const { loading, user, email, signOut } = useAuth()
  const navigate = useNavigate()
  const [docs, setDocs] = useState<SavedDocument[]>([])
  const [fetching, setFetching] = useState(false)
  const [error, setError] = useState('')
  const [renaming, setRenaming] = useState<{ id: string; title: string } | null>(null)
  const [busyId, setBusyId] = useState('')

  const load = useCallback(async () => {
    setFetching(true)
    setError('')
    try {
      setDocs(await listDocuments())
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load your documents.')
    } finally {
      setFetching(false)
    }
  }, [])

  useEffect(() => {
    if (!loading && !user) {
      navigate(`/login?next=${encodeURIComponent('/documents')}`, { replace: true })
    }
  }, [loading, user, navigate])

  useEffect(() => {
    if (user) void load()
  }, [user, load])

  const saveRename = async (id: string) => {
    if (!renaming || renaming.id !== id) return
    const title = renaming.title.trim()
    if (!title) return
    setBusyId(id)
    setError('')
    try {
      const updated = await updateDocument(id, { title })
      setDocs((prev) => prev.map((doc) => (doc.id === id ? updated : doc)))
      setRenaming(null)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not rename that document.')
    } finally {
      setBusyId('')
    }
  }

  const remove = async (doc: SavedDocument) => {
    if (!window.confirm(`Delete “${doc.title}”? This cannot be undone.`)) return
    setBusyId(doc.id)
    setError('')
    try {
      await deleteDocument(doc.id)
      setDocs((prev) => prev.filter((row) => row.id !== doc.id))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not delete that document.')
    } finally {
      setBusyId('')
    }
  }

  return (
    <div className="builder">
      <div className="builder-bar">
        <div className="shell builder-bar-inner">
          <div>
            <p className="eyebrow">Your account</p>
            <h1 className="builder-title">My CVs</h1>
          </div>
          <div className="builder-bar-actions">
            <span className="save-state">{email}</span>
            <button className="btn btn-ghost btn-sm" onClick={() => void signOut()}>
              Sign out
            </button>
            <Link to="/builder" className="btn btn-ghost btn-sm">
              New resume
            </Link>
            <Link to="/cover-letter" className="btn btn-solid btn-sm">
              New letter
            </Link>
          </div>
        </div>
      </div>

      <div className="shell account-body">
        {error && (
          <p className="docx-error" role="status">
            {error}
          </p>
        )}

        {fetching && docs.length === 0 && <p className="save-state">Loading your documents…</p>}

        {!fetching && !error && docs.length === 0 && (
          <section className="card auth-card">
            <div className="card-head">
              <h2>Nothing saved yet</h2>
              <p>
                Press “Save to account” in either builder and the document lands here, on
                any device you sign in from.
              </p>
            </div>
            <Link to="/builder" className="btn btn-solid btn-sm">
              Open the builder
            </Link>
          </section>
        )}

        {docs.length > 0 && (
          <ul className="doc-list">
            {docs.map((doc) => (
              <li className="doc-row" key={doc.id}>
                <div className="doc-main">
                  <span className="doc-kind">
                    {doc.kind === 'resume' ? 'Resume' : 'Cover letter'}
                  </span>

                  {renaming?.id === doc.id ? (
                    <form
                      className="doc-rename"
                      onSubmit={(event) => {
                        event.preventDefault()
                        void saveRename(doc.id)
                      }}
                    >
                      <input
                        className="input"
                        value={renaming.title}
                        maxLength={120}
                        autoFocus
                        onChange={(event) =>
                          setRenaming({ id: doc.id, title: event.target.value })
                        }
                      />
                      <button
                        className="btn btn-solid btn-sm"
                        type="submit"
                        disabled={busyId === doc.id}
                      >
                        Save
                      </button>
                      <button
                        className="btn btn-ghost btn-sm"
                        type="button"
                        onClick={() => setRenaming(null)}
                      >
                        Cancel
                      </button>
                    </form>
                  ) : (
                    <>
                      <p className="doc-title">{doc.title}</p>
                      <p className="doc-meta">Updated {formatDate(doc.updated_at)}</p>
                    </>
                  )}
                </div>

                <div className="doc-actions">
                  <Link className="btn btn-solid btn-sm" to={openPath(doc)}>
                    Open
                  </Link>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => setRenaming({ id: doc.id, title: doc.title })}
                  >
                    Rename
                  </button>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => void remove(doc)}
                    disabled={busyId === doc.id}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
