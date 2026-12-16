// npm run seed
//
// Adds 6 sample food posts to the live app, posted by a new "Vultures Demo Organizer"
// account, so Find Food has something on it. Posts disappear 2 hours after they go live
// (that's how the app works), so run this again whenever Find Food is empty.
//
// Works locally (Node 18+) and in the StackBlitz terminal. It doesn't change any app code
// or settings: it signs up a throwaway @columbia.edu account and posts through the same
// security rules as the app.

import { readFile } from 'node:fs/promises'
import { firebaseConfig } from '../src/firebase.js'
import { addSamplePosts, createDemoOrganizer } from './seed-core.js'

const photoDir = new URL('../src/assets/demo/', import.meta.url)

async function loadPhoto(fileName) {
  const bytes = await readFile(new URL(fileName, photoDir))
  return `data:image/jpeg;base64,${bytes.toString('base64')}`
}

const clock = (ms) => new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })

try {
  console.log('Adding sample posts to Vultures...')
  const organizer = await createDemoOrganizer(firebaseConfig)
  console.log(`  Posting as ${organizer.name} (${organizer.email})`)
  const added = await addSamplePosts(firebaseConfig, organizer, loadPhoto, {
    onProgress: (post, n, total) => console.log(`  ${n}/${total}  ${post.food} · ${post.building}`),
  })
  const first = Math.min(...added.map((p) => p.expiresAt))
  const last = Math.max(...added.map((p) => p.expiresAt))
  console.log(`\nDone. ${added.length} posts are live on Find Food now.`)
  console.log(`They disappear between ${clock(first)} and ${clock(last)} (2 hours after each went live).`)
  console.log('Open the app (or refresh it) and sign in with your own account to see them as a student.')
} catch (err) {
  console.error(`\nCouldn't add the sample posts: ${err.message}`)
  console.error('Check your internet connection and try again.')
  process.exitCode = 1
}
