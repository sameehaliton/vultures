import { useEffect, useState } from 'react'

export const MINUTE = 60 * 1000
export const HOUR = 60 * MINUTE
// A post disappears 2 hours after students are notified.
export const POST_LIFETIME = 2 * HOUR

// Current time. Also re-renders the component every `intervalMs`, so countdowns
// and scheduled posts update on their own. Returns the real time on every render
// (not the last tick), so a post that just went live shows up right away.
export function useNow(intervalMs = 15000) {
  const [, setTick] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])
  return Date.now()
}

// "8:30 PM"
export function clock(ms) {
  return new Date(ms).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

// "1 hr 15 min", "40 min", "2 hr", "less than 1 min"
export function duration(msLeft) {
  const totalMin = Math.ceil(msLeft / MINUTE)
  if (totalMin < 1) return 'less than 1 min'
  const h = Math.floor(totalMin / 60)
  const m = totalMin % 60
  if (h === 0) return `${m} min`
  if (m === 0) return `${h} hr`
  return `${h} hr ${m} min`
}

// "scheduled" | "live" | "expired" | "gone"
export function postState(post, now) {
  if (post.status === 'gone') return 'gone'
  if (now < post.notifyAt) return 'scheduled'
  if (now >= post.expiresAt) return 'expired'
  return 'live'
}

// Event end times offered on Post Food: every 15 minutes from the next
// quarter hour, for the next 3 hours (8:30 PM -> 8:45 PM ... 11:45 PM).
export function eventEndOptions(now) {
  const quarter = 15 * MINUTE
  const first = Math.floor(now / quarter) * quarter + quarter
  return Array.from({ length: 13 }, (_, i) => first + i * quarter)
}
