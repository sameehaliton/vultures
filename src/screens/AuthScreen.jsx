// Layout 1: Log in / Sign up, plus Forgot password (Screens 1A to 1G).

import { ArrowLeft, Mail } from 'lucide-react'
import { useState } from 'react'
import { logIn, resetPassword, signUp } from '../api'
import { Field, FieldError, PasswordInput, PrimaryButton, Segmented } from '../components/ui'

const SCHOOL_EMAIL = /^[^@\s]+@(columbia|barnard)\.edu$/i
const SCHOOL_EMAIL_MSG = 'Use your Columbia or Barnard email (@columbia.edu or @barnard.edu).'

function authMessage(err) {
  switch (err?.code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
    case 'auth/invalid-email':
      return 'Email or password is incorrect.'
    case 'auth/too-many-requests':
      return 'Too many tries. Wait a minute, then try again.'
    case 'auth/operation-not-allowed':
      return 'Email sign-in is not turned on for this Firebase project yet.'
    default:
      return "Couldn't connect. Check your connection and try again."
  }
}

export default function AuthScreen() {
  const [mode, setMode] = useState('login') // login | signup | forgot | sent
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  function switchMode(next) {
    setMode(next)
    setErrors({})
    setPassword('')
    setConfirm('')
  }

  async function submitLogin(e) {
    e.preventDefault()
    const errs = {}
    if (!email.trim()) errs.email = 'Enter your email.'
    if (!password) errs.password = 'Enter your password.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setBusy(true)
    try {
      await logIn(email.trim(), password)
      // App switches to Find Food when the user changes.
    } catch (err) {
      const message = authMessage(err)
      setErrors({ form: message, wrongPair: message === 'Email or password is incorrect.' })
      setPassword('')
    } finally {
      setBusy(false)
    }
  }

  async function submitSignup(e) {
    e.preventDefault()
    const errs = {}
    if (!name.trim()) errs.name = 'Enter your name.'
    if (!email.trim()) errs.email = 'Enter your email.'
    else if (!SCHOOL_EMAIL.test(email.trim())) errs.email = SCHOOL_EMAIL_MSG
    if (password.length < 8) errs.password = 'Use at least 8 characters.'
    if (confirm !== password) errs.confirm = "Passwords don't match."
    setErrors(errs)
    if (Object.keys(errs).length) return
    setBusy(true)
    try {
      await signUp(name.trim(), email.trim(), password)
    } catch (err) {
      if (err?.code === 'auth/email-already-in-use') setErrors({ email: 'An account with this email already exists.', taken: true })
      else if (err?.code === 'auth/weak-password') setErrors({ password: 'Use a stronger password (at least 8 characters).' })
      else setErrors({ form: authMessage(err) })
    } finally {
      setBusy(false)
    }
  }

  async function submitReset(e) {
    e.preventDefault()
    if (!email.trim()) return setErrors({ email: 'Enter your email.' })
    setBusy(true)
    setErrors({})
    try {
      await resetPassword(email.trim())
      setMode('sent')
    } catch (err) {
      setErrors({ form: err?.code === 'auth/invalid-email' ? 'Enter a valid email.' : authMessage(err) })
    } finally {
      setBusy(false)
    }
  }

  if (mode === 'sent') {
    return (
      <main className="screen">
        <div style={{ marginTop: 120 }}>
          <div className="circle-icon" style={{ marginBottom: 22 }}>
            <Mail size={30} aria-hidden />
          </div>
          <h1 className="screen-title" style={{ fontSize: 22 }}>
            Check your inbox for a reset link.
          </h1>
          <p className="tagline" style={{ fontSize: 15 }}>
            We sent it to {email.trim()}.
          </p>
          <button className="link" style={{ marginTop: 28 }} onClick={() => switchMode('login')}>
            Back to log in
          </button>
        </div>
      </main>
    )
  }

  if (mode === 'forgot') {
    return (
      <main className="screen">
        <button className="link" style={{ display: 'flex', alignItems: 'center', gap: 8 }} onClick={() => switchMode('login')}>
          <ArrowLeft size={20} aria-hidden /> Back to log in
        </button>
        <h1 className="screen-title" style={{ marginTop: 40 }}>
          Reset your password
        </h1>
        <p className="tagline" style={{ fontSize: 15, marginBottom: 28 }}>
          Enter the email you signed up with. We'll send you a link to set a new password.
        </p>
        <form onSubmit={submitReset} noValidate>
          <Field label="Email" error={errors.email}>
            {(a) => (
              <input {...a} className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            )}
          </Field>
          {errors.form && (
            <div style={{ marginBottom: 16 }}>
              <FieldError>{errors.form}</FieldError>
            </div>
          )}
          <PrimaryButton type="submit" busy={busy} busyLabel="Sending..." style={{ marginTop: 12 }}>
            Send reset link
          </PrimaryButton>
        </form>
      </main>
    )
  }

  const isLogin = mode === 'login'
  return (
    <main className="screen">
      <div style={{ marginTop: 44, marginBottom: 32 }}>
        <h1 className="app-title">Vultures</h1>
        <p className="tagline">Free leftover food on campus</p>
      </div>

      <Segmented
        label="Log in or sign up"
        value={mode}
        onChange={switchMode}
        options={[
          { value: 'login', label: 'Log in' },
          { value: 'signup', label: 'Sign up' },
        ]}
      />

      <form onSubmit={isLogin ? submitLogin : submitSignup} noValidate style={{ marginTop: 28 }}>
        {!isLogin && (
          <Field label="Name" error={errors.name}>
            {(a) => <input {...a} className="input" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />}
          </Field>
        )}

        <Field label="Email" error={errors.email} hint={isLogin ? undefined : 'Use your @columbia.edu or @barnard.edu email'}>
          {(a) => (
            <input
              {...a}
              className="input"
              type="email"
              inputMode="email"
              autoComplete={isLogin ? 'username' : 'email'}
              placeholder="uni@columbia.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          )}
        </Field>
        {errors.taken && (
          <button type="button" className="link" style={{ margin: '-6px 0 16px' }} onClick={() => switchMode('login')}>
            Log in instead
          </button>
        )}

        <Field
          label="Password"
          error={errors.password || (isLogin && errors.wrongPair ? errors.form : undefined)}
          hint={isLogin ? undefined : 'At least 8 characters'}
        >
          {(a) => (
            <PasswordInput
              {...a}
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          )}
        </Field>

        {!isLogin && (
          <Field label="Confirm password" error={errors.confirm}>
            {(a) => <PasswordInput {...a} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />}
          </Field>
        )}

        {isLogin && (
          <button type="button" className="link" style={{ marginBottom: 8 }} onClick={() => switchMode('forgot')}>
            Forgot password?
          </button>
        )}

        {errors.form && !errors.wrongPair && (
          <div style={{ margin: '8px 0' }}>
            <FieldError>{errors.form}</FieldError>
          </div>
        )}

        <PrimaryButton
          type="submit"
          busy={busy}
          busyLabel={isLogin ? 'Logging in...' : 'Creating account...'}
          style={{ marginTop: 24 }}
        >
          {isLogin ? 'Log in' : 'Create account'}
        </PrimaryButton>
      </form>
    </main>
  )
}
