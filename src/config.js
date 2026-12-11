// Dev-only switches for recording the demo video.

// SIMULATE_FAILURE (same idea as IA3): makes saves and the Find Food load fail,
// so the error state and its Try again button can be shown on camera.
//   false     -> normal behavior
//   'once'    -> the first attempt of each action fails, Try again succeeds
//   'always'  -> every attempt fails
// You can also turn it on without editing code by adding ?fail=once or ?fail=always
// to the preview URL (before the #), e.g. https://.../?fail=once#/find
export const SIMULATE_FAILURE = false

// Extra delay (ms) added to saves while SIMULATE_FAILURE is on, so the
// "Posting..." / "Saving..." state is visible long enough to see.
export const SIMULATED_DELAY_MS = 900

function fromUrl() {
  const value = new URLSearchParams(window.location.search).get('fail')
  if (value === 'once' || value === 'always') return value
  if (value === '' || value === '1' || value === 'true') return 'once'
  return null
}

export const failureMode = fromUrl() ?? (SIMULATE_FAILURE === true ? 'once' : SIMULATE_FAILURE)

// Shows the "Add demo posts" button on Find Food when the URL has ?seed (before the #).
export const showSeedButton = new URLSearchParams(window.location.search).has('seed')
