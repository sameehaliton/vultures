import { useCallback, useEffect, useRef, useState } from 'react'
import { logOut, onUser, watchLivePosts, watchMyOnTheWay } from './api'
import { BottomNav, StatusBar, Toasts } from './components/ui'
import { clock, useNow } from './lib/time'
import AuthScreen from './screens/AuthScreen'
import FindFoodScreen, { visiblePosts } from './screens/FindFoodScreen'
import PostDetailsScreen from './screens/PostDetailsScreen'
import PostFoodScreen, { EMPTY_DRAFT } from './screens/PostFoodScreen'

// ---------- tiny hash router ----------
// #/find          Find Food, list      #/find/map[/id]  Find Food, map (optionally focused on a post)
// #/post          Post Food            #/p/<id>         Post Details

function parseHash() {
  const parts = window.location.hash.replace(/^#\/?/, '').split('/')
  if (parts[0] === 'post') return { page: 'post' }
  if (parts[0] === 'p' && parts[1]) return { page: 'details', id: parts[1] }
  if (parts[0] === 'find' && parts[1] === 'map') return { page: 'find', view: 'map', focusId: parts[2] || null }
  return { page: 'find', view: 'list' }
}

function go(hash) {
  if (window.location.hash !== hash) window.location.hash = hash
}

function useRoute() {
  const [route, setRoute] = useState(parseHash)
  useEffect(() => {
    const onChange = () => setRoute(parseHash())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}

// ---------- in-app alerts (stand-in for push notifications) ----------

function useToasts() {
  const [toasts, setToasts] = useState([])
  const dismiss = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), [])
  const show = useCallback(
    (text, onClick) => {
      const id = Math.random().toString(36).slice(2)
      setToasts((t) => [...t.slice(-2), { id, text, onClick }])
      setTimeout(() => dismiss(id), 6000)
    },
    [dismiss],
  )
  return { toasts, show, dismiss }
}

export default function App() {
  const route = useRoute()
  const routeRef = useRef(route)
  routeRef.current = route
  const now = useNow(15000)

  const [user, setUser] = useState(undefined) // undefined = still checking
  const [feed, setFeed] = useState({ status: 'loading', posts: [] })
  const [feedAttempt, setFeedAttempt] = useState(0)
  const [draft, setDraft] = useState(EMPTY_DRAFT)
  const [returnTo, setReturnTo] = useState('#/find')
  const [flash, setFlash] = useState(null)
  const { toasts, show, dismiss } = useToasts()
  const uid = user?.uid

  useEffect(() => onUser(setUser), [])

  // Live posts, shared by Find Food and the new-food alert.
  useEffect(() => {
    if (!uid) return
    setFeed((f) => ({ ...f, status: 'loading' }))
    return watchLivePosts(
      (posts) => setFeed({ status: 'ready', posts }),
      (err) => {
        console.error('Load posts failed', err)
        setFeed((f) => ({ ...f, status: 'error' }))
      },
    )
  }, [uid, feedAttempt])

  // "Free food: ..." when someone else's post goes live while the app is open.
  const seenLive = useRef(null)
  useEffect(() => {
    if (feed.status !== 'ready') return
    const live = visiblePosts(feed.posts, now)
    if (seenLive.current) {
      for (const p of live) {
        if (!seenLive.current.has(p.id) && p.createdBy !== uid) {
          show(`Free food: ${p.food} @ ${p.building}, ${p.room}`, () => {
            setReturnTo('#/find')
            go(`#/p/${p.id}`)
          })
        }
      }
    }
    seenLive.current = new Set(live.map((p) => p.id))
  }, [feed, now, uid, show])

  // "The ... are all gone" for posts this user said they were on the way to.
  useEffect(() => {
    if (!uid) return
    const lastStatus = new Map()
    return watchMyOnTheWay(
      uid,
      (posts) => {
        for (const p of posts) {
          const before = lastStatus.get(p.id)
          const viewingIt = routeRef.current.page === 'details' && routeRef.current.id === p.id
          if (before === 'live' && p.status === 'gone' && !viewingIt) {
            show(`All gone: ${p.food} at ${p.building}. Sorry!`, () => go(`#/p/${p.id}`))
          }
          lastStatus.set(p.id, p.status)
        }
      },
      (err) => console.warn('On-the-way alerts unavailable', err),
    )
  }, [uid, show])

  // Find Food is the default tab after logging in.
  const wasLoggedIn = useRef(null)
  useEffect(() => {
    if (user === undefined) return
    if (wasLoggedIn.current === false && user) go('#/find')
    wasLoggedIn.current = Boolean(user)
  }, [user])

  async function handleLogout() {
    await logOut()
    setDraft(EMPTY_DRAFT)
    setFeed({ status: 'loading', posts: [] })
    seenLive.current = null
    go('#/find')
  }

  const clearFlash = useCallback(() => setFlash(null), [])
  const freshPostForm = () => {
    setDraft(EMPTY_DRAFT)
    go('#/post')
  }

  let content
  let tab = 'find'
  if (user === undefined) {
    content = (
      <div className="center-state">
        <h1 className="app-title">Vultures</h1>
        <span className="spinner" aria-label="Loading" />
      </div>
    )
  } else if (!user) {
    content = <AuthScreen />
  } else if (route.page === 'post') {
    tab = 'post'
    content = (
      <PostFoodScreen
        user={user}
        draft={draft}
        setDraft={setDraft}
        onPosted={(id, notifyAt) => {
          setDraft(EMPTY_DRAFT)
          setFlash(
            notifyAt > Date.now() + 60000
              ? `Posted! Students will be notified at ${clock(notifyAt)}.`
              : 'Posted! Students have been notified.',
          )
          setReturnTo('#/post')
          go(`#/p/${id}`)
        }}
      />
    )
  } else if (route.page === 'details') {
    tab = returnTo === '#/post' ? 'post' : 'find'
    content = (
      <PostDetailsScreen
        key={route.id}
        id={route.id}
        user={user}
        flash={flash}
        clearFlash={clearFlash}
        onBack={() => go(returnTo)}
        onFindFood={() => go('#/find')}
        onOpenMap={(id) => go(`#/find/map/${id}`)}
        onPostMore={freshPostForm}
        onCancelled={freshPostForm}
      />
    )
  } else {
    content = (
      <FindFoodScreen
        user={user}
        feed={{ ...feed, retry: () => setFeedAttempt((a) => a + 1) }}
        view={route.view}
        setView={(v) => go(v === 'map' ? '#/find/map' : '#/find')}
        focusId={route.focusId}
        onLogout={handleLogout}
        onOpen={(id, from) => {
          setReturnTo(from === 'map' ? '#/find/map' : '#/find')
          go(`#/p/${id}`)
        }}
      />
    )
  }

  return (
    <div className="phone">
      <StatusBar />
      {content}
      {user && <BottomNav tab={tab} onFind={() => go('#/find')} onPost={() => go('#/post')} />}
      <Toasts toasts={toasts} onDismiss={dismiss} />
    </div>
  )
}
