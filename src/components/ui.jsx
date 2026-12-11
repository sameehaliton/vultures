import { BatteryFull, CircleCheck, CirclePlus, Eye, EyeOff, Search, SignalHigh, TriangleAlert, Wifi, X } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { useNow } from '../lib/time'

// Message under a field with an error: red text with a warning icon.
export function FieldError({ children, id }) {
  if (!children) return null
  return (
    <div className="field-error" id={id} role="alert">
      <TriangleAlert size={16} strokeWidth={2.4} aria-hidden />
      <span>{children}</span>
    </div>
  )
}

// Label + control + hint + error, all wired up for screen readers.
export function Field({ label, error, hint, children, className = '', style }) {
  const id = useId()
  const errorId = `${id}-error`
  const hintId = `${id}-hint`
  const describedBy = [error && errorId, hint && hintId].filter(Boolean).join(' ') || undefined
  return (
    <div className={`field ${error ? 'has-error' : ''} ${className}`} style={style}>
      <label htmlFor={id}>{label}</label>
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': describedBy })}
      {hint && !error && (
        <div className="hint" id={hintId}>
          {hint}
        </div>
      )}
      <FieldError id={errorId}>{error}</FieldError>
    </div>
  )
}

export function PasswordInput(props) {
  const [show, setShow] = useState(false)
  return (
    <div className="input-wrap">
      <input {...props} type={show ? 'text' : 'password'} className="input" />
      <button
        type="button"
        className="eye-btn"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? 'Hide password' : 'Show password'}
      >
        {show ? <EyeOff size={22} /> : <Eye size={22} />}
      </button>
    </div>
  )
}

export function Segmented({ options, value, onChange, label, compact = false }) {
  return (
    <div className={`segmented ${compact ? 'compact' : ''}`} role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

// Primary button that shows a spinner and a busy label while saving.
export function PrimaryButton({ busy, busyLabel, children, className = '', disabled, ...rest }) {
  return (
    <button {...rest} className={`btn btn-primary ${busy ? 'is-busy' : ''} ${className}`} disabled={busy || disabled}>
      {busy ? (
        <>
          <span className="spinner" aria-hidden />
          {busyLabel}
        </>
      ) : (
        children
      )}
    </button>
  )
}

function useEscape(onClose) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
}

// Bottom sheet picker (How much / Building / Event end time).
export function SheetPicker({ title, subtitle, options, value, onPick, onClose }) {
  useEscape(onClose)
  const listRef = useRef(null)
  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"], button')?.focus()
  }, [])
  return (
    <>
      <div className="overlay" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title}>
        <div className="sheet-handle" />
        <div className="sheet-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={24} />
          </button>
        </div>
        {subtitle && <p className="sheet-sub">{subtitle}</p>}
        <div className="sheet-list" role="listbox" aria-label={title} ref={listRef}>
          {options.map((o) => (
            <button
              key={o.value}
              type="button"
              role="option"
              className="sheet-option"
              aria-selected={o.value === value}
              onClick={() => onPick(o.value)}
            >
              {o.label}
              {o.value === value && <CircleCheck size={22} aria-hidden />}
            </button>
          ))}
        </div>
      </div>
    </>
  )
}

// Confirm dialog with one filled and one outlined button.
export function ConfirmDialog({ title, body, confirmLabel, cancelLabel, onConfirm, onCancel }) {
  useEscape(onCancel)
  const confirmRef = useRef(null)
  useEffect(() => confirmRef.current?.focus(), [])
  return (
    <>
      <div className="overlay" onClick={onCancel} />
      <div className="dialog" role="alertdialog" aria-modal="true" aria-labelledby="dlg-title">
        <h2 id="dlg-title">{title}</h2>
        <p>{body}</p>
        <button ref={confirmRef} className="btn btn-primary" onClick={onConfirm}>
          {confirmLabel}
        </button>
        <button className="btn btn-outline" onClick={onCancel}>
          {cancelLabel}
        </button>
      </div>
    </>
  )
}

// In-app alerts shown at the top of the phone (stand-in for push notifications).
export function Toasts({ toasts, onDismiss }) {
  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((t) => (
        <button
          key={t.id}
          className="toast"
          onClick={() => {
            onDismiss(t.id)
            t.onClick?.()
          }}
        >
          <span className="circle-icon" style={{ width: 28, height: 28, background: 'var(--leaf)', color: 'var(--surface-raised)', flex: 'none' }}>
            <strong style={{ fontSize: 15 }}>V</strong>
          </span>
          <span>
            <div className="toast-app">Vultures</div>
            {t.text}
          </span>
        </button>
      ))}
    </div>
  )
}

// Decorative iPhone status bar, shown only inside the desktop phone frame
// (hidden on real phones by CSS) so the demo video reads as an iPhone.
export function StatusBar() {
  const now = useNow(30 * 1000)
  const time = new Date(now).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M$/i, '')
  return (
    <div className="status-bar" aria-hidden>
      <span className="status-time">{time}</span>
      <span className="status-icons">
        <SignalHigh size={17} strokeWidth={2.6} />
        <Wifi size={16} strokeWidth={2.6} />
        <BatteryFull size={22} strokeWidth={1.8} />
      </span>
    </div>
  )
}

export function BottomNav({ tab, onFind, onPost }) {
  return (
    <nav className="bottom-nav" aria-label="Main">
      <button aria-current={tab === 'find' ? 'page' : undefined} onClick={onFind}>
        <Search size={22} strokeWidth={tab === 'find' ? 2.4 : 2} aria-hidden />
        Find Food
      </button>
      <button aria-current={tab === 'post' ? 'page' : undefined} onClick={onPost}>
        <CirclePlus size={22} strokeWidth={tab === 'post' ? 2.4 : 2} aria-hidden />
        Post Food
      </button>
    </nav>
  )
}

