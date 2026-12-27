import './style.css'
import { Game } from './game/Game'

// iOS home-screen apps can lay out one status bar short of the screen: size the page from the screen (--app-h). See the trovster-games skill.
if ((navigator as Navigator & { standalone?: boolean }).standalone) {
  const root = document.documentElement
  root.classList.add('standalone')
  const fit = () => {
    const short = Math.min(screen.width, screen.height), long = Math.max(screen.width, screen.height), w = root.clientWidth
    root.style.setProperty('--app-h', w === short ? `${long}px` : w === long ? `${short}px` : '100%')
  }
  new ResizeObserver(fit).observe(root)
  addEventListener('load', fit)
}

const app = document.querySelector<HTMLDivElement>('#app')!, splash = document.getElementById('splash')
app.innerHTML = '<canvas aria-hidden="true"></canvas>'
// The town's signs and the postmarks are painted with Barlow, so it has to be here first.
await Promise.allSettled(['italic 900 20px Barlow', '700 20px Barlow'].map(f => document.fonts.load(f)))
try {
  const game = new Game(app.querySelector('canvas')!, app)
  // ?day=3 starts on Wednesday, with the parcels before it left with whoever would have them. It replaces the save.
  const day = Number(new URLSearchParams(location.search).get('day'))
  if (day >= 1 && day <= 6) game.jump(Math.floor(day))
  if (import.meta.env.DEV) Object.assign(window, { game })
  if (import.meta.hot) import.meta.hot.dispose(() => game.dispose())
  const fill = document.getElementById('splash-fill')
  if (fill) Object.assign(fill.style, { transition: 'width .2s ease-out', width: '100%' })
  setTimeout(() => { splash?.classList.add('done'); setTimeout(() => splash?.remove(), 500) }, 250)
} catch (error) {
  splash?.remove()
  app.innerHTML = '<div class="boot">Tiny Tarmac: Return to Sender needs WebGL.<span>Turn on graphics acceleration and reload to play.</span></div>'
  console.error(error)
}

// Offline: sw.js (emitted by the build) precaches the whole game. Needs https or localhost.
if (import.meta.env.PROD && 'serviceWorker' in navigator) void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`)
