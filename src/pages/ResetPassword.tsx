import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth'

/**
 * Landing page for the password-reset email. Supabase sends the link to
 * /reset-password with the recovery tokens in the URL; the client in
 * src/supabase.ts (detectSessionInUrl) turns those into a short-lived session,
 * which is all updateUser needs to set a new password.
 */
export default function ResetPassword() {
  const { configured, loading, user, updatePassword } = useAuth()
  const navigate = useNavigate()

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (!configured) {
    return (
      <div className="shell account-page">
        <section className="card auth-card">
          <div className="card-head">
            <p className="eyebrow">Accounts</p>
            <h2>Accounts are not connected in this build</h2>
            <p>
              No Supabase project is configured, so password reset is switched off as
              well. The builders still work and keep saving in this browser.
            </p>
          </div>
          <Link to="/builder" className="btn btn-solid btn-sm">
            Back to the builder
          </Link>
        </section>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="shell account-page">
        <section className="card auth-card">
          <div className="card-head">
            <p className="eyebrow">Accounts</p>
            <h2>Checking your reset link…</h2>
          </div>
        </section>
      </div>
    )
  }

  // No session means the link was already used, has expired (they last an
  // hour), or was opened in a different browser from the one that asked.
  if (!user) {
    return (
      <div className="shell account-page">
        <section className="card auth-card">
          <div className="card-head">
            <p className="eyebrow">Accounts</p>
            <h2>That reset link is no longer valid</h2>
            <p>
              Reset links work once and expire after an hour, so they cannot be reused.
              Request a fresh one and open it as soon as it arrives.
            </p>
          </div>
          <div className="auth-actions">
            <Link to="/login" className="btn btn-solid btn-sm">
              Request a new link
            </Link>
            <Link to="/builder" className="btn btn-ghost btn-sm">
              Back to the builder
            </Link>
          </div>
        </section>
      </div>
    )
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')

    if (password.length < 8) {
      setError('Use a password of at least 8 characters.')
      return
    }
    if (password !== confirm) {
      setError('The two passwords do not match.')
      return
    }

    setBusy(true)
    try {
      const result = await updatePassword(password)
      if (result.error) setError(result.error)
      else navigate('/documents', { replace: true })
    } catch {
      setError('Something went wrong. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="shell account-page">
      <section className="card auth-card">
        <div className="card-head">
          <p className="eyebrow">Accounts</p>
          <h2>Set a new password</h2>
          <p>
            You are signed in as {user.email}. Choose a new password and every other
            session stays signed in.
          </p>
        </div>

        <form className="auth-form" onSubmit={submit} noValidate>
          <label className="field field-wide">
            <span className="field-label">New password</span>
            <input
              className="input"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 8 characters"
            />
          </label>
          <label className="field field-wide">
            <span className="field-label">Repeat new password</span>
            <input
              className="input"
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
            />
          </label>

          {error && (
            <p className="auth-error" role="status">
              {error}
            </p>
          )}

          <button className="btn btn-solid btn-block" type="submit" disabled={busy}>
            {busy ? 'Saving…' : 'Save new password'}
          </button>
        </form>

        <p className="auth-switch">
          <Link to="/login" className="text-link-btn">
            Back to sign in
          </Link>
        </p>
      </section>
    </div>
  )
}
