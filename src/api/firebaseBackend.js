// Real backend: Firebase Authentication (email + password) and Cloud Firestore.
// Every function returns plain objects with times as milliseconds, so the UI never
// touches Firestore types. The demo backend (demoBackend.js) has the same shape.

import { initializeApp } from 'firebase/app'
import {
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth'
import {
  Timestamp,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getFirestore,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore'
import { firebaseConfig } from '../firebase'

const app = initializeApp(firebaseConfig)
const auth = getAuth(app)
const db = getFirestore(app)
const posts = collection(db, 'posts')

// A write that has not reached the server after this long is reported as failed,
// so the UI never sits on "Posting..." forever when the connection drops.
const WRITE_TIMEOUT_MS = 15000
// Same for the first load of a listener.
const LOAD_TIMEOUT_MS = 12000

function withTimeout(promise) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(Object.assign(new Error('Timed out'), { code: 'timeout' })), WRITE_TIMEOUT_MS),
    ),
  ])
}

const ms = (value) => (value instanceof Timestamp ? value.toMillis() : value ?? null)

function toPost(snap) {
  const d = snap.data({ serverTimestamps: 'estimate' })
  return {
    id: snap.id,
    photo: d.photo,
    food: d.food,
    servings: d.servings,
    building: d.building,
    room: d.room,
    needsSwipe: Boolean(d.needsSwipe),
    whoCanGetIn: d.whoCanGetIn || '',
    notifyAt: ms(d.notifyAt),
    expiresAt: ms(d.expiresAt),
    status: d.status,
    onTheWay: d.onTheWay || [],
    createdBy: d.createdBy,
    createdByName: d.createdByName,
    createdAt: ms(d.createdAt),
    goneAt: ms(d.goneAt),
  }
}

function toUser(u) {
  if (!u) return null
  return { uid: u.uid, email: u.email, name: u.displayName || u.email.split('@')[0] }
}

// ---------- Auth ----------

const userListeners = new Set()

export function onUser(callback) {
  userListeners.add(callback)
  const unsub = onAuthStateChanged(auth, (u) => callback(toUser(u)))
  return () => {
    userListeners.delete(callback)
    unsub()
  }
}

export async function signUp(name, email, password) {
  const cred = await createUserWithEmailAndPassword(auth, email, password)
  await updateProfile(cred.user, { displayName: name })
  // onAuthStateChanged fired before the name was saved, so send the updated user.
  const user = toUser(cred.user)
  userListeners.forEach((cb) => cb(user))
  return user
}

export async function logIn(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password)
  return toUser(cred.user)
}

export function logOut() {
  return signOut(auth)
}

export function resetPassword(email) {
  return sendPasswordResetEmail(auth, email)
}

// ---------- Posts ----------

// Listens to a query and reports an error if no server answer arrives in time.
function listen(q, onData, onError) {
  let gotServerData = false
  const timer = setTimeout(() => {
    if (!gotServerData) onError(Object.assign(new Error('Load timed out'), { code: 'timeout' }))
  }, LOAD_TIMEOUT_MS)
  const unsub = onSnapshot(
    q,
    { includeMetadataChanges: true },
    (snap) => {
      // Ignore cache-only snapshots until the server has answered once.
      if (snap.metadata.fromCache && !gotServerData) return
      gotServerData = true
      clearTimeout(timer)
      onData(snap)
    },
    (err) => {
      clearTimeout(timer)
      onError(err)
    },
  )
  return () => {
    clearTimeout(timer)
    unsub()
  }
}

// Posts with status "live". Scheduled/expired filtering happens on the client.
export function watchLivePosts(onData, onError) {
  return listen(query(posts, where('status', '==', 'live')), (snap) => onData(snap.docs.map(toPost)), onError)
}

// Posts the user said they are on the way to (for the "all gone" alert).
export function watchMyOnTheWay(uid, onData, onError) {
  return listen(
    query(posts, where('onTheWay', 'array-contains', uid)),
    (snap) => onData(snap.docs.map(toPost)),
    onError,
  )
}

export function watchPost(id, onData, onError) {
  return listen(doc(db, 'posts', id), (snap) => onData(snap.exists() ? toPost(snap) : null), onError)
}

// A new id is made before saving so a retry after a timeout reuses it
// instead of creating a duplicate post.
export function newPostId() {
  return doc(posts).id
}

export function createPost(id, data, user) {
  return withTimeout(
    setDoc(doc(db, 'posts', id), {
      photo: data.photo,
      food: data.food,
      servings: data.servings,
      building: data.building,
      room: data.room,
      needsSwipe: data.needsSwipe,
      whoCanGetIn: data.needsSwipe ? data.whoCanGetIn : '',
      notifyAt: Timestamp.fromMillis(data.notifyAt),
      expiresAt: Timestamp.fromMillis(data.expiresAt),
      status: 'live',
      onTheWay: data.onTheWay || [],
      createdBy: user.uid,
      createdByName: user.name,
      createdAt: serverTimestamp(),
    }),
  )
}

export function setOnTheWay(id, uid, going) {
  return withTimeout(updateDoc(doc(db, 'posts', id), { onTheWay: going ? arrayUnion(uid) : arrayRemove(uid) }))
}

export function markGone(id) {
  return withTimeout(updateDoc(doc(db, 'posts', id), { status: 'gone', goneAt: serverTimestamp() }))
}

export function notifyNow(id, now, expiresAt) {
  return withTimeout(
    updateDoc(doc(db, 'posts', id), {
      notifyAt: Timestamp.fromMillis(now),
      expiresAt: Timestamp.fromMillis(expiresAt),
    }),
  )
}

export function cancelPost(id) {
  return withTimeout(deleteDoc(doc(db, 'posts', id)))
}
