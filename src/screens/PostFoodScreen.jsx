// Layout 2: Post Food tab (Screens 2A to 2I).

import { Camera, ChevronDown, Clock, ImagePlus, TriangleAlert } from 'lucide-react'
import { useRef, useState } from 'react'
import { createPost, newPostId } from '../api'
import { Field, FieldError, PrimaryButton, Segmented, SheetPicker } from '../components/ui'
import { BUILDINGS, SERVINGS } from '../lib/buildings'
import { resizePhoto } from '../lib/photo'
import { POST_LIFETIME, clock, eventEndOptions, useNow } from '../lib/time'

export const EMPTY_DRAFT = {
  photo: '',
  food: '',
  servings: '',
  building: '',
  room: '',
  needsSwipe: false,
  whoCanGetIn: '',
  notifyMode: 'now', // now | later
  eventEnd: null, // ms
  postId: null, // kept across retries so a retry never makes a duplicate post
}

function validate(d, now) {
  const e = {}
  if (!d.photo) e.photo = 'Add a photo of the food.'
  if (!d.food.trim()) e.food = 'Tell students what the food is.'
  if (!d.servings) e.servings = 'Choose how much there is.'
  if (!d.building) e.building = 'Choose a building.'
  if (!d.room.trim()) e.room = 'Add a room number.'
  if (d.needsSwipe && !d.whoCanGetIn.trim()) e.whoCanGetIn = 'Say who can get in.'
  if (d.notifyMode === 'later' && !d.eventEnd) e.eventEnd = 'Pick when your event ends.'
  else if (d.notifyMode === 'later' && d.eventEnd <= now) e.eventEnd = 'That time has passed. Pick a later time.'
  return e
}

export default function PostFoodScreen({ user, draft, setDraft, onPosted }) {
  const now = useNow(30000)
  const [errors, setErrors] = useState({})
  const [sheet, setSheet] = useState(null) // servings | building | time
  const [photoState, setPhotoState] = useState('idle') // idle | working | error
  const [saveState, setSaveState] = useState('idle') // idle | saving | error
  const fileRef = useRef(null)
  const formRef = useRef(null)
  const saving = saveState === 'saving'

  const set = (patch) => {
    setDraft((d) => ({ ...d, ...patch }))
    // A message clears once its field is filled.
    setErrors((errs) => {
      const next = { ...errs }
      Object.keys(patch).forEach((k) => delete next[k])
      if ('notifyMode' in patch) delete next.eventEnd
      return next
    })
  }

  async function onPhoto(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setPhotoState('working')
    try {
      const photo = await resizePhoto(file)
      set({ photo })
      setPhotoState('idle')
    } catch {
      setPhotoState('error')
    }
  }

  async function submit(e) {
    e.preventDefault()
    if (saving) return
    const errs = validate(draft, Date.now())
    setErrors(errs)
    if (Object.keys(errs).length) {
      requestAnimationFrame(() =>
        formRef.current?.querySelector('.has-error')?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
      )
      return
    }
    const postId = draft.postId || newPostId()
    setDraft((d) => ({ ...d, postId }))
    const notifyAt = draft.notifyMode === 'later' ? draft.eventEnd : Date.now()
    setSaveState('saving')
    try {
      await createPost(
        postId,
        {
          photo: draft.photo,
          food: draft.food.trim(),
          servings: draft.servings,
          building: draft.building,
          room: draft.room.trim(),
          needsSwipe: draft.needsSwipe,
          whoCanGetIn: draft.whoCanGetIn.trim(),
          notifyAt,
          expiresAt: notifyAt + POST_LIFETIME,
        },
        user,
      )
      setSaveState('idle')
      onPosted(postId, notifyAt)
    } catch (err) {
      console.error('Post failed', err)
      setSaveState('error')
    }
  }

  const timeOptions = eventEndOptions(now).map((t) => ({ value: t, label: clock(t) }))

  return (
    <>
      <main className="screen" aria-busy={saving}>
        <h1 className="screen-title" style={{ marginBottom: 18 }}>
          Post leftover food
        </h1>

        <form ref={formRef} onSubmit={submit} noValidate>
          <fieldset disabled={saving} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
            {/* Photo (required) */}
            <input ref={fileRef} type="file" accept="image/*" className="visually-hidden" onChange={onPhoto} tabIndex={-1} />
            <button
              type="button"
              className={`photo-box ${draft.photo ? 'has-photo' : ''} ${photoState === 'error' || errors.photo ? 'has-error' : ''}`}
              onClick={() => fileRef.current?.click()}
              aria-label={draft.photo ? 'Change photo' : 'Add photo (required)'}
            >
              {photoState === 'working' ? (
                <>
                  <span className="spinner" aria-hidden />
                  <span className="subtle">Preparing photo...</span>
                </>
              ) : photoState === 'error' ? (
                <>
                  <FieldError>Photo didn't upload. Try again.</FieldError>
                  <span className="subtle small">Tap to choose the photo again</span>
                </>
              ) : draft.photo ? (
                <>
                  <img src={draft.photo} alt="Your food photo" />
                  <span className="photo-change">
                    <Camera size={15} aria-hidden /> Change photo
                  </span>
                </>
              ) : (
                <>
                  <ImagePlus size={30} aria-hidden />
                  <strong>Add photo</strong>
                  <span className="subtle small">Required. Show how much is left.</span>
                </>
              )}
            </button>

            <Field label="What's the food?" error={errors.food}>
              {(a) => (
                <input
                  {...a}
                  className="input"
                  placeholder="e.g. 4 pizzas from Joe's, cheese and pepperoni"
                  maxLength={120}
                  value={draft.food}
                  onChange={(e) => set({ food: e.target.value })}
                />
              )}
            </Field>

            <Field label="How much is there?" error={errors.servings}>
              {(a) => (
                <button {...a} type="button" className="input" onClick={() => setSheet('servings')}>
                  {draft.servings ? `Feeds ${draft.servings}` : <span className="placeholder">Choose amount</span>}
                  <ChevronDown size={20} aria-hidden />
                </button>
              )}
            </Field>

            <div className="row">
              <Field label="Building" error={errors.building} style={{ flex: 1.65 }}>
                {(a) => (
                  <button {...a} type="button" className="input" onClick={() => setSheet('building')}>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {draft.building || <span className="placeholder">Choose building</span>}
                    </span>
                    <ChevronDown size={20} aria-hidden style={{ flex: 'none' }} />
                  </button>
                )}
              </Field>
              <Field label="Room number" error={errors.room} style={{ flex: 1 }}>
                {(a) => (
                  <input
                    {...a}
                    className="input"
                    placeholder="e.g. 833"
                    maxLength={60}
                    value={draft.room}
                    onChange={(e) => set({ room: e.target.value })}
                  />
                )}
              </Field>
            </div>

            <div className="toggle-row">
              <span className="field-label" id="swipe-label">
                Need special swipe access?
              </span>
              <Segmented
                compact
                label="Need special swipe access?"
                value={draft.needsSwipe ? 'yes' : 'no'}
                onChange={(v) => set({ needsSwipe: v === 'yes', whoCanGetIn: v === 'yes' ? draft.whoCanGetIn : '' })}
                options={[
                  { value: 'yes', label: 'Yes' },
                  { value: 'no', label: 'No' },
                ]}
              />
            </div>

            {draft.needsSwipe && (
              <Field label="Who can get in?" error={errors.whoCanGetIn}>
                {(a) => (
                  <textarea
                    {...a}
                    className="input"
                    rows={2}
                    maxLength={160}
                    placeholder="e.g. Columbia students with a CUID only"
                    value={draft.whoCanGetIn}
                    onChange={(e) => set({ whoCanGetIn: e.target.value })}
                  />
                )}
              </Field>
            )}

            <div role="radiogroup" aria-labelledby="notify-label" className={errors.eventEnd ? 'has-error' : ''}>
              <div className="field-label" id="notify-label" style={{ marginBottom: 4 }}>
                When should we notify students?
              </div>
              <label className="radio">
                <input
                  type="radio"
                  name="notify"
                  checked={draft.notifyMode === 'now'}
                  onChange={() => set({ notifyMode: 'now' })}
                />
                Now
              </label>
              <div className="radio">
                <input
                  type="radio"
                  name="notify"
                  id="notify-later"
                  checked={draft.notifyMode === 'later'}
                  onChange={() => (draft.eventEnd ? set({ notifyMode: 'later' }) : setSheet('time'))}
                />
                <label htmlFor="notify-later" style={{ cursor: 'pointer' }}>
                  When my event ends at
                </label>
                <button type="button" className="time-chip" onClick={() => setSheet('time')} aria-label="Set event end time">
                  <Clock size={17} aria-hidden />
                  {draft.eventEnd ? clock(draft.eventEnd) : 'Set time'}
                </button>
              </div>
              <FieldError>{errors.eventEnd}</FieldError>
              <p className="hint" style={{ margin: '6px 0 20px' }}>
                Posting after your event keeps food for your attendees.
              </p>
            </div>
          </fieldset>

          {saveState === 'error' && (
            <div className="banner banner-error" role="alert">
              <TriangleAlert size={20} aria-hidden />
              <span>Couldn't post. Check your connection and try again. Nothing was posted; your entries are kept.</span>
            </div>
          )}
          <PrimaryButton type="submit" busy={saving} busyLabel="Posting..." disabled={!draft.photo}>
            {saveState === 'error' ? 'Try again' : 'Post food'}
          </PrimaryButton>
          <p className="hint" style={{ textAlign: 'center', marginTop: 10 }}>
            Your post will disappear 2 hours after students are notified.
          </p>
        </form>
      </main>

      {sheet === 'servings' && (
        <SheetPicker
          title="How much is there?"
          value={draft.servings}
          options={SERVINGS.map((s) => ({ value: s, label: `Feeds ${s}` }))}
          onPick={(v) => {
            set({ servings: v })
            setSheet(null)
          }}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet === 'building' && (
        <SheetPicker
          title="Building"
          value={draft.building}
          options={BUILDINGS.map((b) => ({ value: b.name, label: b.name }))}
          onPick={(v) => {
            set({ building: v })
            setSheet(null)
          }}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet === 'time' && (
        <SheetPicker
          title="Event ends at"
          subtitle="Students are notified at this time."
          value={draft.eventEnd}
          options={timeOptions}
          onPick={(v) => {
            set({ eventEnd: v, notifyMode: 'later' })
            setSheet(null)
          }}
          onClose={() => setSheet(null)}
        />
      )}
    </>
  )
}
