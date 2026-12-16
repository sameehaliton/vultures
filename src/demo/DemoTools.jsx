// Demo version only (the `demo` branch). A panel for graders and for recording videos:
// add sample posts from a demo organizer, remove them, and turn on the failure
// simulation. It sits next to the app and never changes the app's own screens.

import { useEffect, useState } from 'react'
import { addSamplePosts, createDemoOrganizer, deletePosts, refreshOrganizer } from '../../scripts/seed-core.js'
import { failureMode } from '../config'
import { firebaseConfig, isFirebaseConfigured } from '../firebase'
import './demo.css'

const photoUrls = import.meta.glob('../assets/demo/*.jpg', { eager: true, query: '?url', import: 'default' })

async function loadPhoto(fileName) {
  const url = photoUrls[`../assets/demo/${fileName}`]
  const blob = await (await fetch(url)).blob()
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Could not read a sample photo.'))
    reader.readAsDataURL(blob)
  })
}

// The organizer and the posts it added are kept for this tab only, so
// "Remove sample posts" still works after the page reloads.
const STORE_KEY = 'vultures-demo-tools'
const loadStore = () => JSON.parse(sessionStorage.getItem(STORE_KEY) || 'null') || { organizer: null, posts: [] }
const saveStore = (store) => sessionStorage.setItem(STORE_KEY, JSON.stringify(store))

const clock = (ms) => new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })

// Failure simulation is read from the URL when the app starts (?fail=once / ?fail=always),
// so switching it means reloading with the new URL.
function setFailureMode(mode) {
  const url = new URL(window.location.href)
  if (mode === 'off') url.searchParams.delete('fail')
  else url.searchParams.set('fail', mode)
  window.location.assign(url.toString())
}

const FAILURE_OPTIONS = [
  { value: 'off', label: 'Off' },
  { value: 'once', label: 'Fail once' },
  { value: 'always', label: 'Always fail' },
]

const FAILURE_HELP = {
  off: 'Everything saves and loads normally.',
  once: 'The first try of each action (log in, sign up, post, on my way, all gone...) and the first Find Food load fails. Use Try again to see it recover.',
  always: 'Every action fails, so the error messages stay on screen. Log in before turning this on.',
}

function Panel() {
  const [store, setStore] = useState(loadStore)
  const [status, setStatus] = useState({ state: 'idle' }) // idle | adding | removing | done | error
  const live = store.posts.filter((p) => p.expiresAt > Date.now())
  const busy = status.state === 'adding' || status.state === 'removing'
  const currentFailure = failureMode || 'off'

  function update(next) {
    saveStore(next)
    setStore(next)
  }

  async function freshOrganizer() {
    if (!store.organizer) return createDemoOrganizer(firebaseConfig)
    return refreshOrganizer(firebaseConfig, store.organizer)
  }

  async function add() {
    setStatus({ state: 'adding', count: 0 })
    try {
      const organizer = await freshOrganizer()
      update({ ...store, organizer })
      const added = await addSamplePosts(firebaseConfig, organizer, loadPhoto, {
        onProgress: (_, n) => setStatus({ state: 'adding', count: n }),
      })
      const next = { organizer, posts: [...store.posts, ...added] }
      update(next)
      setStatus({
        state: 'done',
        message: `Added ${added.length} posts. They disappear between ${clock(Math.min(...added.map((p) => p.expiresAt)))} and ${clock(Math.max(...added.map((p) => p.expiresAt)))}.`,
      })
    } catch (err) {
      console.error('Add sample posts failed', err)
      setStatus({ state: 'error', message: `Couldn't add sample posts (${err.message}). Check your connection and try again.` })
    }
  }

  async function remove() {
    setStatus({ state: 'removing' })
    try {
      const organizer = await freshOrganizer()
      await deletePosts(firebaseConfig, organizer, store.posts.map((p) => p.id))
      update({ organizer, posts: [] })
      setStatus({ state: 'done', message: 'Removed the sample posts.' })
    } catch (err) {
      console.error('Remove sample posts failed', err)
      setStatus({ state: 'error', message: `Couldn't remove the sample posts (${err.message}). Try again.` })
    }
  }

  return (
    <>
      <p className="demo-intro">
        This is the <strong>demo version</strong> of Vultures. The regular app is the same, without this panel.
      </p>

      <section className="demo-section" aria-labelledby="demo-samples">
        <h3 id="demo-samples">Sample posts</h3>
        <p>
          Posts disappear 2 hours after they go live, so Find Food may be empty. This adds 6 posts from a separate{' '}
          <em>Vultures Demo Organizer</em> account, so you see them as a student.
        </p>
        {!isFirebaseConfigured ? (
          <p className="demo-note">Sample posts need the Firebase config in src/firebase.js.</p>
        ) : (
          <div className="demo-buttons">
            <button className="btn btn-primary" onClick={add} disabled={busy}>
              {status.state === 'adding' ? `Adding ${Math.min(status.count + 1, 6)} of 6...` : 'Add sample posts'}
            </button>
            {store.posts.length > 0 && (
              <button className="btn btn-outline" onClick={remove} disabled={busy}>
                {status.state === 'removing' ? 'Removing...' : `Remove sample posts (${live.length} live)`}
              </button>
            )}
          </div>
        )}
        {(status.state === 'done' || status.state === 'error') && (
          <p className={status.state === 'error' ? 'demo-msg demo-msg-error' : 'demo-msg'} role="status">
            {status.message}
          </p>
        )}
      </section>

      <section className="demo-section" aria-labelledby="demo-failures">
        <h3 id="demo-failures">Simulate failures</h3>
        <div className="segmented compact demo-seg" role="group" aria-label="Simulate failures">
          {FAILURE_OPTIONS.map((o) => (
            <button
              key={o.value}
              type="button"
              aria-pressed={currentFailure === o.value}
              onClick={() => currentFailure !== o.value && setFailureMode(o.value)}
            >
              {o.label}
            </button>
          ))}
        </div>
        <p>{FAILURE_HELP[currentFailure]} Changing this reloads the page.</p>
      </section>

      <section className="demo-section" aria-labelledby="demo-live">
        <h3 id="demo-live">See live updates</h3>
        <p>
          Open this link again in a private window and sign up as a second student. New posts, &ldquo;on the way&rdquo;
          counts and &ldquo;all gone&rdquo; update in both windows without refreshing.
        </p>
      </section>
    </>
  )
}

export default function DemoTools() {
  // Wide screens: a card beside the phone frame. Phones and narrow windows: a button that opens a sheet.
  const wide = useWide()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  if (wide) {
    return (
      <aside className="demo-card" aria-label="Demo tools">
        <h2 className="demo-title">Demo tools</h2>
        <Panel />
      </aside>
    )
  }

  return (
    <>
      <button className="demo-pill" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="demo-sheet">
        Demo tools
      </button>
      {open && (
        <div className="demo-backdrop" onClick={() => setOpen(false)}>
          <aside
            id="demo-sheet"
            className="demo-sheet"
            aria-label="Demo tools"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="demo-sheet-head">
              <h2 className="demo-title">Demo tools</h2>
              <button className="link" onClick={() => setOpen(false)}>
                Close
              </button>
            </div>
            <Panel />
          </aside>
        </div>
      )}
    </>
  )
}

function useWide() {
  const query = '(min-width: 1100px)'
  const [wide, setWide] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const onChange = () => setWide(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return wide
}
