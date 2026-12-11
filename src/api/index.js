// The one module screens import for data. It picks the Firebase backend when
// src/firebase.js has a real config (demo backend otherwise) and adds the
// SIMULATE_FAILURE behavior from src/config.js on top.

import { SIMULATED_DELAY_MS, failureMode } from '../config'
import { isFirebaseConfigured } from '../firebase'
import * as demo from './demoBackend'

const backend = isFirebaseConfigured ? await import('./firebaseBackend') : demo

export const isDemoMode = !isFirebaseConfigured
if (isDemoMode) console.info('Vultures demo mode: data is saved in this browser only. Paste the Firebase config into src/firebase.js.')

// ---------- failure simulation ----------

const failedOnce = new Set()

function shouldFail(key) {
  if (!failureMode) return false
  if (failureMode === 'always') return true
  if (failedOnce.has(key)) return false
  failedOnce.add(key)
  return true
}

const simulatedError = () => Object.assign(new Error('Simulated failure'), { code: 'simulated' })
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// Wraps a save so it can fail on purpose. Keyed by action name, so with 'once'
// each kind of action fails the first time and works on Try again.
function save(key, fn) {
  return async (...args) => {
    if (failureMode) await delay(SIMULATED_DELAY_MS)
    if (shouldFail(key)) throw simulatedError()
    return fn(...args)
  }
}

// ---------- exports ----------

export const { onUser, logOut, newPostId } = backend
export const signUp = save('signUp', backend.signUp)
export const logIn = save('logIn', backend.logIn)
export const resetPassword = save('resetPassword', backend.resetPassword)
export const createPost = save('createPost', backend.createPost)
export const setOnTheWay = save('setOnTheWay', backend.setOnTheWay)
export const markGone = save('markGone', backend.markGone)
export const notifyNow = save('notifyNow', backend.notifyNow)
export const cancelPost = save('cancelPost', backend.cancelPost)

export function watchLivePosts(onData, onError) {
  if (shouldFail('loadPosts')) {
    const timer = setTimeout(() => onError(simulatedError()), SIMULATED_DELAY_MS)
    return () => clearTimeout(timer)
  }
  return backend.watchLivePosts(onData, onError)
}

export function watchPost(id, onData, onError) {
  return backend.watchPost(id, onData, onError)
}

export function watchMyOnTheWay(uid, onData, onError) {
  return backend.watchMyOnTheWay(uid, onData, onError)
}
