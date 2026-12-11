// Layout 4: Post Details, student view (4A to 4F) and organizer view (4G to 4L).

import {
  ArrowLeft,
  CircleCheck,
  Clock,
  CreditCard,
  Info,
  MapPin,
  TriangleAlert,
  Users,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { cancelPost, markGone, notifyNow, setOnTheWay, watchPost } from '../api'
import { MiniMap } from '../components/Maps'
import { ConfirmDialog, PrimaryButton } from '../components/ui'
import { POST_LIFETIME, clock, duration, postState, useNow } from '../lib/time'

function people(n) {
  return n === 1 ? '1 person' : `${n} people`
}

// Runs a save and remembers it, so a failed one can be retried with Try again.
function useAction() {
  const [state, setState] = useState({ status: 'idle' })
  async function run(key, fn) {
    setState({ status: 'busy', key, fn })
    try {
      await fn()
      setState({ status: 'idle' })
      return true
    } catch (err) {
      console.error('Save failed', err)
      setState({ status: 'error', key, fn })
      return false
    }
  }
  return { ...state, run, retry: () => run(state.key, state.fn), busyWith: (k) => state.status === 'busy' && state.key === k }
}

function SaveError({ action }) {
  if (action.status !== 'error') return null
  return (
    <div className="inline-error" role="alert">
      <span>
        <TriangleAlert size={16} aria-hidden /> Couldn't save. Check your connection.
      </span>
      <button className="link" style={{ fontSize: 14 }} onClick={action.retry}>
        Try again
      </button>
    </div>
  )
}

function LocationBox({ post, onOpenMap }) {
  return (
    <div className="location-box">
      <div className="place">
        <MapPin size={20} aria-hidden style={{ flex: 'none', marginTop: 2 }} />
        <div>
          <strong>{post.building}</strong>
          <span className="subtle">{post.room}</span>
        </div>
      </div>
      <div className="mini-map">
        <MiniMap building={post.building} />
        {onOpenMap && (
          <button className="open-map" onClick={onOpenMap}>
            Open in Map
          </button>
        )}
      </div>
    </div>
  )
}

function AccessBox({ post }) {
  if (!post.needsSwipe) return null
  return (
    <div className="access-box">
      <CreditCard size={20} aria-hidden style={{ flex: 'none', marginTop: 1 }} />
      <div>
        <strong>Who can get in:</strong>
        {post.whoCanGetIn}
      </div>
    </div>
  )
}

function TopBar({ title, onBack }) {
  return (
    <div className="top-bar">
      <button className="icon-btn" onClick={onBack} aria-label="Back">
        <ArrowLeft size={24} />
      </button>
      <h1>{title}</h1>
    </div>
  )
}

function EndState({ icon, title, lines, buttonLabel, onButton }) {
  return (
    <div className="end-state">
      {icon && <div className="circle-icon">{icon}</div>}
      <h2>{title}</h2>
      {lines.map((l, i) => (
        <p key={i}>{l}</p>
      ))}
      <div style={{ marginTop: 16 }}>
        <PrimaryButton onClick={onButton}>{buttonLabel}</PrimaryButton>
      </div>
    </div>
  )
}

export default function PostDetailsScreen({ id, user, flash, clearFlash, onBack, onFindFood, onOpenMap, onPostMore, onCancelled }) {
  const now = useNow(15000)
  const [load, setLoad] = useState({ status: 'loading', post: null })
  const [attempt, setAttempt] = useState(0)
  const [confirm, setConfirm] = useState(null) // gone | cancel
  const action = useAction()

  useEffect(() => {
    setLoad((l) => ({ ...l, status: l.post ? l.status : 'loading' }))
    return watchPost(
      id,
      (post) => setLoad({ status: 'ready', post }),
      (err) => {
        console.error('Load post failed', err)
        setLoad((l) => (l.post ? l : { status: 'error', post: null }))
      },
    )
  }, [id, attempt])

  useEffect(() => {
    if (!flash) return
    const t = setTimeout(clearFlash, 4000)
    return () => clearTimeout(t)
  }, [flash, clearFlash])

  const post = load.post

  if (load.status === 'loading') {
    return (
      <div className="screen-fill">
        <TopBar title="Post details" onBack={onBack} />
        <div className="details-scroll">
          <div className="skeleton big-photo" />
          <div className="skeleton" style={{ height: 22, width: '80%', marginBottom: 12 }} />
          <div className="skeleton" style={{ height: 16, width: '40%' }} />
        </div>
      </div>
    )
  }

  if (load.status === 'error') {
    return (
      <div className="screen-fill">
        <TopBar title="Post details" onBack={onBack} />
        <div className="center-state" role="alert">
          <TriangleAlert size={32} aria-hidden />
          <h2>Couldn't load this post. Check your connection.</h2>
          <div style={{ width: 200, marginTop: 8 }}>
            <PrimaryButton onClick={() => setAttempt((a) => a + 1)}>Try again</PrimaryButton>
          </div>
        </div>
      </div>
    )
  }

  if (!post) {
    return (
      <div className="screen-fill">
        <TopBar title="Post details" onBack={onBack} />
        <EndState
          title="This post is no longer available."
          lines={['The organizer removed it.']}
          buttonLabel="See what's available"
          onButton={onFindFood}
        />
      </div>
    )
  }

  const isOwner = post.createdBy === user.uid
  const state = postState(post, now)
  const count = post.onTheWay.length
  const imGoing = post.onTheWay.includes(user.uid)

  // ---------- Organizer view ----------
  if (isOwner) {
    if (state === 'gone') {
      return (
        <div className="screen-fill">
          <TopBar title="Your post" onBack={onBack} />
          <EndState
            icon={<CircleCheck size={30} aria-hidden />}
            title="Post ended"
            lines={[
              count ? `We let the ${people(count)} on the way know.` : 'No one was on the way.',
              'Thanks for not wasting food!',
              <span key="f" className="subtle">
                <strong style={{ color: 'var(--ink)' }}>{post.food}</strong>
                <br />
                Removed from the Find Food list and map
              </span>,
            ]}
            buttonLabel="Post more food"
            onButton={onPostMore}
          />
        </div>
      )
    }
    if (state === 'expired') {
      return (
        <div className="screen-fill">
          <TopBar title="Your post" onBack={onBack} />
          <EndState
            icon={<Clock size={30} aria-hidden />}
            title={`This post expired at ${clock(post.expiresAt)}`}
            lines={[
              'Perishable food listings are removed 2 hours after students are notified.',
              <span key="f" className="subtle">
                <strong style={{ color: 'var(--ink)' }}>{post.food}</strong>
                <br />
                Notified {clock(post.notifyAt)} · Removed from Find Food
              </span>,
            ]}
            buttonLabel="Post more food"
            onButton={onPostMore}
          />
        </div>
      )
    }

    const scheduled = state === 'scheduled'
    return (
      <div className="screen-fill">
        <TopBar title="Your post" onBack={onBack} />
        <div className="details-scroll">
          {flash && (
            <button className="banner banner-success" style={{ width: '100%', textAlign: 'left' }} onClick={clearFlash} role="status">
              <Info size={20} aria-hidden />
              <span>{flash}</span>
            </button>
          )}

          <div className="status-box">
            {scheduled ? (
              <>
                <div className="status-title">
                  <Clock size={20} aria-hidden /> Scheduled for {clock(post.notifyAt)}
                </div>
                <div className="subtle" style={{ marginTop: 6, fontSize: 14 }}>
                  Hidden from students until {clock(post.notifyAt)}
                </div>
                <div className="subtle" style={{ marginTop: 4, fontSize: 14 }}>
                  Expires 2 hr after students are notified ({clock(post.expiresAt)})
                </div>
              </>
            ) : (
              <>
                <div className="status-title">
                  <span className="live-dot" aria-hidden /> <span className="live-word">Live</span>
                </div>
                <div className="subtle" style={{ marginTop: 6, fontSize: 14 }}>
                  Notified {clock(post.notifyAt)} · Expires in {duration(post.expiresAt - now)}
                </div>
              </>
            )}
            <div className="divider" />
            <div className="big-count" aria-live="polite">
              <Users size={20} aria-hidden /> {people(count)} on the way
            </div>
          </div>

          <img className="big-photo" src={post.photo} alt={`Photo of ${post.food}`} />
          <h2 className="details-title">{post.food}</h2>
          <div className="fact">
            <Users size={16} aria-hidden /> Feeds {post.servings}
          </div>
          <div className="fact">
            <MapPin size={16} aria-hidden /> {post.building}, {post.room}
          </div>
          <div className="fact">
            <CreditCard size={16} aria-hidden /> {post.needsSwipe ? `Swipe access: ${post.whoCanGetIn}` : 'No special access needed'}
          </div>
          <div className="fact">
            <Clock size={16} aria-hidden /> Posted {clock(Math.min(post.createdAt || Infinity, post.notifyAt))}
          </div>
          <LocationBox post={post} />
        </div>

        <div className="action-bar">
          <SaveError action={action} />
          {scheduled ? (
            <div className="btn-row" style={{ width: '100%' }}>
              <PrimaryButton
                busy={action.busyWith('notify')}
                busyLabel="Notifying..."
                disabled={action.status === 'busy'}
                onClick={() => {
                  const t = Date.now()
                  action.run('notify', () => notifyNow(post.id, t, t + POST_LIFETIME))
                }}
              >
                Notify now
              </PrimaryButton>
              <button className="btn btn-outline" disabled={action.status === 'busy'} onClick={() => setConfirm('cancel')}>
                {action.busyWith('cancel') ? 'Canceling...' : 'Cancel post'}
              </button>
            </div>
          ) : (
            <PrimaryButton busy={action.busyWith('gone')} busyLabel="Ending post..." onClick={() => setConfirm('gone')}>
              Mark as all gone
            </PrimaryButton>
          )}
        </div>

        {confirm === 'gone' && (
          <ConfirmDialog
            title="Mark as all gone?"
            body={count ? `This ends your post and tells the ${people(count)} on the way.` : 'This ends your post and removes it from Find Food.'}
            confirmLabel="Yes, end post"
            cancelLabel="Keep post live"
            onCancel={() => setConfirm(null)}
            onConfirm={() => {
              setConfirm(null)
              action.run('gone', () => markGone(post.id))
            }}
          />
        )}
        {confirm === 'cancel' && (
          <ConfirmDialog
            title="Cancel this post?"
            body="It will be deleted and no one will be notified."
            confirmLabel="Cancel post"
            cancelLabel="Keep post"
            onCancel={() => setConfirm(null)}
            onConfirm={async () => {
              setConfirm(null)
              if (await action.run('cancel', () => cancelPost(post.id))) onCancelled()
            }}
          />
        )}
      </div>
    )
  }

  // ---------- Student view ----------
  if (state === 'expired') {
    return (
      <div className="screen-fill">
        <TopBar title="Post details" onBack={onBack} />
        <EndState
          icon={<Clock size={30} aria-hidden />}
          title="This post has expired."
          lines={[
            'Food is only listed for 2 hours.',
            <span key="f" className="subtle">
              <strong style={{ color: 'var(--ink)' }}>{post.food}</strong>
              <br />
              {post.building}, {post.room} · Expired {clock(post.expiresAt)}
            </span>,
          ]}
          buttonLabel="See what's available"
          onButton={onFindFood}
        />
      </div>
    )
  }

  if (state === 'scheduled') {
    return (
      <div className="screen-fill">
        <TopBar title="Post details" onBack={onBack} />
        <EndState
          icon={<Clock size={30} aria-hidden />}
          title="This post isn't live yet."
          lines={['Students are notified when the organizer is ready.']}
          buttonLabel="See what's available"
          onButton={onFindFood}
        />
      </div>
    )
  }

  const gone = state === 'gone'
  return (
    <div className="screen-fill">
      <TopBar title="Post details" onBack={onBack} />
      <div className="details-scroll">
        {gone && (
          <div className="banner banner-gone" role="alert" style={{ fontSize: 15 }}>
            <Info size={20} aria-hidden />
            <span>All gone, sorry!</span>
          </div>
        )}
        <div className={gone ? 'faded' : ''}>
          <img className="big-photo" src={post.photo} alt={`Photo of ${post.food}`} />
          <h2 className="details-title">{post.food}</h2>
          <span className="chip">Feeds {post.servings}</span>
          {gone ? (
            <div className="fact">
              <Clock size={16} aria-hidden />
              <span>
                Marked all gone{post.goneAt ? ` at ${clock(post.goneAt)}` : ''} <span className="dot-sep">·</span> Posted{' '}
                {clock(post.notifyAt)}
              </span>
            </div>
          ) : (
            <>
              <div className="fact strong">
                <Clock size={16} aria-hidden />
                <span>
                  Expires in {duration(post.expiresAt - now)} <span className="dot-sep">· Posted {clock(post.notifyAt)}</span>
                </span>
              </div>
              <div className="fact strong" aria-live="polite">
                <Users size={16} aria-hidden />
                {count === 0
                  ? 'Be the first on the way'
                  : imGoing
                    ? count === 1
                      ? '1 person on the way (you)'
                      : `${people(count)} on the way (including you)`
                    : `${people(count)} on the way`}
              </div>
            </>
          )}
          <LocationBox post={post} onOpenMap={gone ? null : () => onOpenMap(post.id)} />
          <AccessBox post={post} />
        </div>
      </div>

      <div className="action-bar">
        {gone ? (
          <>
            <PrimaryButton onClick={onFindFood}>Back to Find Food</PrimaryButton>
            <span className="hint">This post was removed from the list and map.</span>
          </>
        ) : (
          <>
            <SaveError action={action} />
            {imGoing ? (
              <div className="on-way-box">
                <CircleCheck size={24} aria-hidden />
                <div>
                  <strong>You're on your way</strong>
                  <span className="hint">We'll let you know if the food runs out.</span>
                </div>
                <button
                  className="link"
                  disabled={action.status === 'busy'}
                  onClick={() => action.run('way', () => setOnTheWay(post.id, user.uid, false))}
                >
                  {action.busyWith('way') ? 'Saving...' : "Can't make it"}
                </button>
              </div>
            ) : (
              <PrimaryButton
                busy={action.busyWith('way')}
                busyLabel="Saving..."
                disabled={action.status === 'busy'}
                onClick={() => action.run('way', () => setOnTheWay(post.id, user.uid, true))}
              >
                I'm on my way
              </PrimaryButton>
            )}
            <button className="link" disabled={action.status === 'busy'} onClick={() => setConfirm('gone')}>
              {action.busyWith('gone') ? 'Marking all gone...' : 'Mark as all gone'}
            </button>
          </>
        )}
      </div>

      {confirm === 'gone' && (
        <ConfirmDialog
          title="Mark as all gone?"
          body="Only do this if the table is empty. Everyone on the way will be notified."
          confirmLabel="Yes, it's all gone"
          cancelLabel="Cancel"
          onCancel={() => setConfirm(null)}
          onConfirm={async () => {
            setConfirm(null)
            if (await action.run('gone', () => markGone(post.id))) onFindFood()
          }}
        />
      )}
    </div>
  )
}
