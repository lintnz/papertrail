import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth'

/** Only same-site paths, so ?next= cannot bounce someone off the site. */
function safeNext(value: string | null): string {
  if (!value || !value.startsWith('/') || value.startsWith('//')) return '/documents'
  return value
}

export default function Login() {
  const { configured, loading, user, email, signIn, signUp, requestPasswordReset, signOut } =
    useAuth()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const next = safeNext(params.get('next'))

  const [mode, setMode] = useState<'in' | 'up' | 'forgot'>('in')
  const [address, setAddress] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  if (!configured) {
    return (
      <div className="shell account-page">
        <section className="card auth-card">
          <div className="card-head">
            <p className="eyebrow">Accounts</p>
            <h2>Accounts are not connected in this build</h2>
            <p>
              No Supabase project is configured, so signing in is switched off. The
              builders still work and keep saving in this browser.
            </p>
          </div>
          <ol className="auth-steps">
            <li>Create a project at supabase.com.</li>
            <li>
              Run <code>supabase/schema.sql</code> in its SQL editor — that creates the
              <code> documents </code>table and its row-level security rules.
            </li>
            <li>
              Put <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> in
              <code> .env </code>locally, and as repository variables for the Pages build.
            </li>
            <li>
              Add this site's URL under Authentication → URL Configuration in Supabase.
            </li>
          </ol>
          <Link to="/builder" className="btn btn-solid btn-sm">
            Back to the builder
          </Link>
        </section>
      </div>
    )
  }

  if (!loading && user) {
    return (
      <div className="shell account-page">
        <section className="card auth-card">
          <div className="card-head">
            <p className="eyebrow">Accounts</p>
            <h2>You are signed in</h2>
            <p>{email}</p>
          </div>
          <div className="auth-actions">
            <button className="btn btn-solid btn-sm" onClick={() => navigate(next, { replace: true })}>
              Continue
            </button>
            <Link to="/documents" className="btn btn-ghost btn-sm">
              My CVs
            </Link>
            <button className="btn btn-ghost btn-sm" onClick={() => void signOut()}>
              Sign out
            </button>
          </div>
        </section>
      </div>
    )
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    setNotice('')
    const clean = address.trim()

    if (!clean.includes('@')) {
      setError(
        mode === 'forgot'
          ? 'Enter the email address on the account.'
          : 'Enter the email address you signed up with.',
      )
      return
    }
    if (mode === 'forgot') {
      setBusy(true)
      try {
        const result = await requestPasswordReset(clean)
        if (result.error) setError(result.error)
        else
          setNotice(
            `If an account uses ${clean}, a reset link is on its way. Open it within the hour to choose a new password.`,
          )
      } catch {
        setError('Something went wrong. Try again.')
      } finally {
        setBusy(false)
      }
      return
    }
    if (mode === 'up' && password.length < 8) {
      setError('Use a password of at least 8 characters.')
      return
    }
    if (!password) {
      setError('Enter your password.')
      return
    }

    setBusy(true)
    try {
      if (mode === 'in') {
        const result = await signIn(clean, password)
        if (result.error) setError(result.error)
        else navigate(next, { replace: true })
      } else {
        const result = await signUp(clean, password)
        if (result.error) setError(result.error)
        else if (result.needsEmailConfirm) {
          setNotice('Account created. Check your inbox for the confirmation link, then sign in.')
          setMode('in')
          setPassword('')
        } else {
          navigate(next, { replace: true })
        }
      }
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
          <h2>
            {mode === 'in'
              ? 'Sign in'
              : mode === 'up'
                ? 'Create your account'
                : 'Reset your password'}
          </h2>
          <p>
            {mode === 'in'
              ? 'Your saved CVs and letters are waiting on the other side.'
              : mode === 'up'
                ? 'An email address and a password. That is the whole sign-up.'
                : 'Enter the email you signed up with and we will send a link to set a new password.'}
          </p>
        </div>

        <form className="auth-form" onSubmit={submit} noValidate>
          <label className="field field-wide">
            <span className="field-label">Email</span>
            <input
              className="input"
              type="email"
              autoComplete="email"
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              placeholder="you@example.com"
            />
          </label>
          {mode !== 'forgot' && (
            <label className="field field-wide">
              <span className="field-label">Password</span>
              <input
                className="input"
                type="password"
                autoComplete={mode === 'in' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={mode === 'up' ? 'At least 8 characters' : ''}
              />
            </label>
          )}

          {error && (
            <p className="auth-error" role="status">
              {error}
            </p>
          )}
          {notice && (
            <p className="auth-notice" role="status">
              {notice}
            </p>
          )}

          <button className="btn btn-solid btn-block" type="submit" disabled={busy}>
            {busy
              ? 'Working…'
              : mode === 'in'
                ? 'Sign in'
                : mode === 'up'
                  ? 'Create account'
                  : 'Send reset link'}
          </button>
        </form>

        {mode === 'in' && (
          <p className="auth-switch">
            <button
              className="text-btn"
              type="button"
              onClick={() => {
                setMode('forgot')
                setError('')
                setNotice('')
              }}
            >
              Forgot your password?
            </button>
          </p>
        )}

        <p className="auth-switch">
          {mode === 'in' ? 'No account yet?' : mode === 'up' ? 'Already have one?' : 'Remembered it?'}{' '}
          <button
            className="text-btn"
            type="button"
            onClick={() => {
              setMode(mode === 'in' ? 'up' : 'in')
              setError('')
              setNotice('')
            }}
          >
            {mode === 'in' ? 'Create one' : 'Sign in'}
          </button>
        </p>
        <p className="auth-fine">
          The builders work without an account. Signing in only stores the documents you
          explicitly save.
        </p>
      </section>
    </div>
  )
}
