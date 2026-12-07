import { useEffect, useRef, useState } from 'react'

type Props = {
  title: string
  confirmLabel: string
  initialValue: string
  busy?: boolean
  error?: string
  onCancel: () => void
  onConfirm: (value: string) => void
}

export default function SaveDialog({
  title,
  confirmLabel,
  initialValue,
  busy = false,
  error = '',
  onCancel,
  onConfirm,
}: Props) {
  const [value, setValue] = useState(initialValue)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
    inputRef.current?.select()
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onCancel])

  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onCancel()
    }}>
      <form
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onSubmit={(event) => {
          event.preventDefault()
          if (!busy) onConfirm(value)
        }}
      >
        <h2 className="modal-title">{title}</h2>
        <label className="field field-wide">
          <span className="field-label">Document name</span>
          <input
            ref={inputRef}
            className="input"
            value={value}
            maxLength={120}
            onChange={(event) => setValue(event.target.value)}
            placeholder="Product designer — Halcyon"
          />
          <span className="field-hint">
            Used only in your list. The CV itself keeps its own name.
          </span>
        </label>
        {error && (
          <p className="auth-error" role="status">
            {error}
          </p>
        )}
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button type="submit" className="btn btn-solid btn-sm" disabled={busy}>
            {busy ? 'Saving…' : confirmLabel}
          </button>
        </div>
      </form>
    </div>
  )
}
