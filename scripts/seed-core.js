// Adds the sample posts to the team's Firebase project as a separate "demo organizer"
// account, so whoever is looking at the app sees them as a student would.
//
// Uses only fetch and the public Firebase REST APIs (no SDK), so the same code runs in
// Node (`npm run seed`, locally or in the StackBlitz terminal) and in a browser.
// It goes through the same security rules as the app: a signed-in school account can
// create posts that it owns.

import { SAMPLE_POSTS } from './sample-posts.js'

const MINUTE = 60 * 1000
const POST_LIFETIME = 120 * MINUTE // posts disappear 2 hours after they go live (same as the app)

const ORGANIZER_NAME = 'Vultures Demo Organizer'

function randomString(length, alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789') {
  const bytes = crypto.getRandomValues(new Uint8Array(length))
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('')
}

async function call(url, { method = 'POST', body, token } = {}) {
  const res = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  const text = await res.text()
  const data = text ? JSON.parse(text) : {}
  if (!res.ok) {
    const message = data.error?.message || `HTTP ${res.status}`
    throw Object.assign(new Error(message), { status: res.status })
  }
  return data
}

// Makes a new throwaway organizer account with a random address and password.
// Nothing is stored in the repo; the password is only kept in memory (and, in the demo
// version, in that browser tab) so the same account can remove its posts later.
export async function createDemoOrganizer(config) {
  const email = `vultures-demo-${randomString(8)}@columbia.edu`
  const password = randomString(24, 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789')
  const auth = await call(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${config.apiKey}`, {
    body: { email, password, returnSecureToken: true },
  })
  await call(`https://identitytoolkit.googleapis.com/v1/accounts:update?key=${config.apiKey}`, {
    body: { idToken: auth.idToken, displayName: ORGANIZER_NAME, returnSecureToken: false },
  })
  return { uid: auth.localId, email, name: ORGANIZER_NAME, idToken: auth.idToken, refreshToken: auth.refreshToken }
}

// ID tokens last an hour; get a fresh one before writing with an older organizer.
export async function refreshOrganizer(config, organizer) {
  const res = await fetch(`https://securetoken.googleapis.com/v1/token?key=${config.apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: organizer.refreshToken }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error?.message || `HTTP ${res.status}`)
  return { ...organizer, idToken: data.id_token, refreshToken: data.refresh_token }
}

const str = (v) => ({ stringValue: v })
const time = (ms) => ({ timestampValue: new Date(ms).toISOString() })

function postFields(post, photo, organizer, now) {
  const notifyAt = now - post.minutesAgo * MINUTE
  return {
    photo: str(photo),
    food: str(post.food),
    servings: str(post.servings),
    building: str(post.building),
    room: str(post.room),
    needsSwipe: { booleanValue: post.needsSwipe },
    whoCanGetIn: str(post.needsSwipe ? post.whoCanGetIn : ''),
    notifyAt: time(notifyAt),
    expiresAt: time(notifyAt + POST_LIFETIME),
    status: str('live'),
    onTheWay: {
      arrayValue: { values: Array.from({ length: post.onTheWay }, (_, i) => str(`demo-student-${i + 1}`)) },
    },
    createdBy: str(organizer.uid),
    createdByName: str(organizer.name),
    createdAt: time(now),
  }
}

const postsUrl = (config) =>
  `https://firestore.googleapis.com/v1/projects/${config.projectId}/databases/(default)/documents/posts`

// loadPhoto(fileName) must return the photo as a JPEG data URL.
// Returns [{ id, food, building, expiresAt }] for the posts it added.
export async function addSamplePosts(config, organizer, loadPhoto, { now = Date.now(), onProgress } = {}) {
  const added = []
  for (const post of SAMPLE_POSTS) {
    const id = randomString(20, 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789')
    const photo = await loadPhoto(post.photoFile)
    await call(`${postsUrl(config)}?documentId=${id}`, {
      token: organizer.idToken,
      body: { fields: postFields(post, photo, organizer, now) },
    })
    const entry = {
      id,
      food: post.food,
      building: post.building,
      expiresAt: now - post.minutesAgo * MINUTE + POST_LIFETIME,
    }
    added.push(entry)
    onProgress?.(entry, added.length, SAMPLE_POSTS.length)
  }
  return added
}

// Deletes posts this organizer added. A post that is already gone is skipped.
export async function deletePosts(config, organizer, ids) {
  for (const id of ids) {
    try {
      await call(`${postsUrl(config)}/${id}`, { method: 'DELETE', token: organizer.idToken })
    } catch (err) {
      if (err.status !== 404) throw err
    }
  }
}

export { SAMPLE_POSTS }
