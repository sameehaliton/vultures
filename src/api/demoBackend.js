// Demo backend, used only while src/firebase.js still has placeholder values.
// It mimics the Firebase backend's functions with localStorage, so the app can be
// tried before the Firebase project exists. Data stays in this browser; other tabs
// of the same browser see changes live (via the "storage" event). Each tab keeps its
// own logged-in user, so two tabs can act as an organizer and a student.

const DATA_KEY = 'vultures-demo-data-v1'
const SESSION_KEY = 'vultures-demo-session-v1'

const fail = (code) => Promise.reject(Object.assign(new Error(code), { code }))
const wait = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms))
const clone = (value) => JSON.parse(JSON.stringify(value))

function load() {
  try {
    return JSON.parse(localStorage.getItem(DATA_KEY)) || { users: {}, posts: {} }
  } catch {
    return { users: {}, posts: {} }
  }
}

function save(data) {
  localStorage.setItem(DATA_KEY, JSON.stringify(data))
  notify()
}

// ---------- change notification ----------

const watchers = new Set()
function notify() {
  watchers.forEach((fn) => fn())
}
window.addEventListener('storage', (e) => {
  if (e.key === DATA_KEY) notify()
})

function watch(select, onData) {
  const run = () => onData(select(load()))
  watchers.add(run)
  setTimeout(run, 300) // pretend the first load takes a moment
  return () => watchers.delete(run)
}

// ---------- Auth ----------

const userListeners = new Set()
const publicUser = (u) => (u ? { uid: u.uid, email: u.email, name: u.name } : null)

function currentUser() {
  const uid = sessionStorage.getItem(SESSION_KEY)
  return Object.values(load().users).find((u) => u.uid === uid) || null
}

function setSession(user) {
  if (user) sessionStorage.setItem(SESSION_KEY, user.uid)
  else sessionStorage.removeItem(SESSION_KEY)
  userListeners.forEach((cb) => cb(publicUser(user)))
}

export function onUser(callback) {
  userListeners.add(callback)
  setTimeout(() => callback(publicUser(currentUser())), 0)
  return () => userListeners.delete(callback)
}

export async function signUp(name, email, password) {
  await wait()
  const data = load()
  const key = email.toLowerCase()
  if (data.users[key]) return fail('auth/email-already-in-use')
  const user = { uid: 'u_' + Math.random().toString(36).slice(2, 10), name, email: key, password }
  data.users[key] = user
  save(data)
  setSession(user)
  return publicUser(user)
}

export async function logIn(email, password) {
  await wait()
  const user = load().users[email.toLowerCase()]
  if (!user || user.password !== password) return fail('auth/invalid-credential')
  setSession(user)
  return publicUser(user)
}

export async function logOut() {
  setSession(null)
}

export async function resetPassword() {
  await wait()
}

// ---------- Posts ----------

const allPosts = (data) => Object.values(data.posts).map(clone)

export function watchLivePosts(onData) {
  return watch((data) => allPosts(data).filter((p) => p.status === 'live'), onData)
}

export function watchMyOnTheWay(uid, onData) {
  return watch((data) => allPosts(data).filter((p) => p.onTheWay.includes(uid)), onData)
}

export function watchPost(id, onData) {
  return watch((data) => (data.posts[id] ? clone(data.posts[id]) : null), onData)
}

export function newPostId() {
  return 'p_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

export async function createPost(id, input, user) {
  await wait()
  const data = load()
  data.posts[id] = {
    id,
    photo: input.photo,
    food: input.food,
    servings: input.servings,
    building: input.building,
    room: input.room,
    needsSwipe: input.needsSwipe,
    whoCanGetIn: input.needsSwipe ? input.whoCanGetIn : '',
    notifyAt: input.notifyAt,
    expiresAt: input.expiresAt,
    status: 'live',
    onTheWay: input.onTheWay || [],
    createdBy: user.uid,
    createdByName: user.name,
    createdAt: Date.now(),
    goneAt: null,
  }
  try {
    save(data)
  } catch {
    return fail('storage-full')
  }
}

async function update(id, change) {
  await wait()
  const data = load()
  if (!data.posts[id]) return fail('not-found')
  change(data.posts[id])
  save(data)
}

export function setOnTheWay(id, uid, going) {
  return update(id, (p) => {
    p.onTheWay = p.onTheWay.filter((x) => x !== uid)
    if (going) p.onTheWay.push(uid)
  })
}

export function markGone(id) {
  return update(id, (p) => {
    p.status = 'gone'
    p.goneAt = Date.now()
  })
}

export function notifyNow(id, now, expiresAt) {
  return update(id, (p) => {
    p.notifyAt = now
    p.expiresAt = expiresAt
  })
}

export async function cancelPost(id) {
  await wait()
  const data = load()
  delete data.posts[id]
  save(data)
}
