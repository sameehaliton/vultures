// Layout 3: Find Food tab, List and Map views (Screens 3A to 3F).

import { Info, TriangleAlert } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { CampusMap } from '../components/Maps'
import { PostCard } from '../components/PostCard'
import { PrimaryButton, Segmented } from '../components/ui'
import { showSeedButton } from '../config'
import { seedDemoPosts } from '../lib/seed'
import { postState, useNow } from '../lib/time'

// Only live posts, newest first (by notify time).
export function visiblePosts(posts, now) {
  return posts.filter((p) => postState(p, now) === 'live').sort((a, b) => b.notifyAt - a.notifyAt)
}

// Shows "Cake at Butler Library is all gone." for 4 seconds when a card disappears.
function useRemovedBanner(feed, visible, now) {
  const prev = useRef(null)
  const [banner, setBanner] = useState(null)
  useEffect(() => {
    if (feed.status !== 'ready') return
    const ids = new Map(visible.map((p) => [p.id, p]))
    if (prev.current) {
      for (const [id, old] of prev.current) {
        if (ids.has(id)) continue
        const still = feed.posts.find((p) => p.id === id)
        const expired = still && postState(still, now) === 'expired'
        setBanner(`${old.food} at ${old.building} ${expired ? 'has expired' : 'is all gone'}.`)
      }
    }
    prev.current = ids
  }, [feed, visible, now])
  useEffect(() => {
    if (!banner) return
    const t = setTimeout(() => setBanner(null), 4000)
    return () => clearTimeout(t)
  }, [banner])
  return [banner, setBanner]
}

function LoadingList() {
  return (
    <div className="post-list" aria-label="Loading free food">
      {[0, 1, 2].map((i) => (
        <div key={i} className="post-card" style={{ borderColor: 'var(--gray-200)' }}>
          <div className="skeleton" style={{ width: 96, height: 96 }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 4 }}>
            <div className="skeleton" style={{ height: 16, width: '90%' }} />
            <div className="skeleton" style={{ height: 12, width: '70%' }} />
            <div className="skeleton" style={{ height: 12, width: '55%' }} />
            <div className="skeleton" style={{ height: 12, width: '40%' }} />
          </div>
        </div>
      ))}
      <p className="subtle small" style={{ textAlign: 'center' }}>
        Loading free food...
      </p>
    </div>
  )
}

export default function FindFoodScreen({ user, feed, view, setView, focusId, onOpen, onLogout }) {
  const now = useNow(15000)
  const visible = visiblePosts(feed.posts, now)
  const [selectedId, setSelectedId] = useState(focusId || null)
  const [banner, setBanner] = useRemovedBanner(feed, visible, now)
  const [seeding, setSeeding] = useState('idle')

  useEffect(() => {
    if (focusId) setSelectedId(focusId)
  }, [focusId])

  // Keep the map preview only while that post is still live.
  const selected = visible.find((p) => p.id === selectedId) || null

  async function seed() {
    setSeeding('busy')
    try {
      await seedDemoPosts(user)
      setSeeding('idle')
    } catch (err) {
      console.error(err)
      setSeeding('error')
    }
  }

  const header = (
    <div className="find-header">
      <div className="title-row">
        <h1 className="screen-title">Find Food</h1>
        <button className="link small" onClick={onLogout} style={{ fontSize: 14 }}>
          Log out
        </button>
      </div>
      <Segmented
        label="View"
        value={view}
        onChange={setView}
        options={[
          { value: 'list', label: 'List' },
          { value: 'map', label: 'Map' },
        ]}
      />
      {showSeedButton && (
        <button className="link small" style={{ marginTop: 10, fontSize: 13 }} onClick={seed} disabled={seeding === 'busy'}>
          {seeding === 'busy' ? 'Adding demo posts...' : seeding === 'error' ? "Couldn't add demo posts. Try again" : 'Add demo posts'}
        </button>
      )}
    </div>
  )

  const bannerEl = banner && (
    <button className="banner banner-gone" style={{ width: '100%', textAlign: 'left' }} onClick={() => setBanner(null)} role="status">
      <Info size={20} aria-hidden />
      <span>{banner}</span>
    </button>
  )

  if (feed.status === 'error') {
    return (
      <div className="screen-fill">
        {header}
        <div className="center-state" role="alert">
          <TriangleAlert size={32} aria-hidden />
          <h2>Couldn't load food. Check your connection.</h2>
          <div style={{ width: 200, marginTop: 8 }}>
            <PrimaryButton onClick={feed.retry}>Try again</PrimaryButton>
          </div>
        </div>
      </div>
    )
  }

  const empty = feed.status === 'ready' && visible.length === 0

  if (view === 'map') {
    return (
      <div className="screen-fill">
        {header}
        <div className="map-area">
          <CampusMap posts={visible} selectedId={selected?.id} focusId={focusId} onSelect={setSelectedId} />
          {banner && <div style={{ position: 'absolute', zIndex: 600, top: 12, left: 12, right: 12 }}>{bannerEl}</div>}
          {feed.status === 'loading' && <div className="map-empty">Loading free food...</div>}
          {empty && <div className="map-empty">No free food right now. Check back soon!</div>}
          {selected && (
            <PostCard className="map-preview" post={selected} now={now} onOpen={() => onOpen(selected.id, 'map')} />
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="screen-fill">
      {header}
      <main className="screen" style={{ paddingTop: 8 }}>
        {bannerEl}
        {feed.status === 'loading' ? (
          <LoadingList />
        ) : empty ? (
          <div className="center-state" style={{ minHeight: '100%' }}>
            <h2>No free food right now. Check back soon!</h2>
            <p>New posts show up here as soon as they go live.</p>
          </div>
        ) : (
          <>
            <p className="list-caption">Live now · newest first</p>
            <div className="post-list">
              {visible.map((p) => (
                <PostCard key={p.id} post={p} now={now} onOpen={() => onOpen(p.id, 'list')} />
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  )
}
