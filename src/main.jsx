import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import DemoTools from './demo/DemoTools'
import './styles.css'

// On a desktop screen the app sits in a true-size 390x844 iPhone frame.
// When the window is too short (or narrow) for that, shrink the whole frame
// proportionally instead of squashing it. Phones (<= 480px wide) go full screen.
function fitPhone() {
  const fit = Math.min(1, (window.innerHeight - 48) / 844, (window.innerWidth - 48) / 390)
  document.documentElement.style.setProperty('--fit', String(Math.max(0.5, fit)))
}
fitPhone()
window.addEventListener('resize', fitPhone)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
    {/* Demo version only: the Demo tools panel (see src/demo/). */}
    <DemoTools />
  </StrictMode>,
)
