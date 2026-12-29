const key = 'sujay-portfolio-theme'
const toggle = document.getElementById('themeToggle')
const meta = document.querySelector('meta[name="theme-color"]')
const subscribers = new Set()
let dark = false
try {
  dark = localStorage.getItem(key) === 'dark'
} catch { /* Storage can be disabled in private browsing. */ }

function apply() {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  meta.content = dark ? '#121f21' : '#fffef8'
  toggle.setAttribute('aria-checked', String(dark))
  toggle.title = dark ? 'Switch to light mode' : 'Switch to dark mode'
  toggle.querySelector('span').textContent = dark ? 'Dark' : 'Light'
  subscribers.forEach(paint => paint())
}

apply()
toggle.addEventListener('click', () => {
  dark = !dark
  if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    changeSky(dark)
  } else apply()
  try {
    localStorage.setItem(key, dark ? 'dark' : 'light')
  } catch { /* Keep the current selection in memory. */ }
})

// Canvas scenes use the same mode as the DOM, without restarting the app.
export const tone = (light, night) => dark ? night : light
export function onThemeChange(paint) {
  subscribers.add(paint)
}

// Capture the moving horizon separately so the page itself stays still.
let sky
function changeSky(night) {
  sky?.remove()
  const band = sky = document.createElement('div')
  band.className = 'sky-pass'
  band.setAttribute('aria-hidden','true')
  const star = '<path d="M-1 -5h2v4h4v2H1v4h-2V1h-4v-2h4z"/>'
  const sun = '<path fill="#ffac43" d="M-9 -21H9v3h6v3h3v6h3V9h-3v6h-3v3H9v3H-9v-3h-6v-3h-3V9h-3V-9h3v-6h3v-3h6z"/><path fill="#fff8af" d="M-9 -18H9v3h6v6h3V4h-36V-9h3v-6h6zM-17 7h34v3h-34zm5 6h24v2h-24z"/>'
  const moon = '<path fill="#fff7cb" d="M-2 -21h9v4H2v5h-4V1h4v5h6v3h9V6h5v6h-5v5h-6v4H-7v-4h-7v-5h-5V5h-3V-7h4v-7h6v-4h10z"/>'
  band.innerHTML = `<svg viewBox="-100 -40 200 80" fill="#fff5b6" shape-rendering="crispEdges">
    ${night ? moon : sun}
    ${Array.from({length:12},(_,i)=>`<g transform="translate(${(i%2?1:-1)*(30+Math.floor(i/2)*12)} ${(i*23)%49-24}) scale(${i%3?.54:1})">${star}</g>`).join('')}
    <path opacity=".85" d="M-86 6h35v2h-35zm18 5h32v2h-32zM35 -6h40v2H35zm19 -5h36v2H54z"/>
  </svg>`
  const t = document.startViewTransition(() => {
    apply()
    if (sky === band) document.body.append(band)
  })
  const cleanup = () => {band.remove(); if (sky === band) sky = null}
  t.ready.then(() => {
    const root = document.documentElement
    const animate = (name, frames) => root.animate(frames, {
      duration: 1450, easing: 'cubic-bezier(.36,.08,.24,1)', fill: 'both',
      pseudoElement: '::view-transition-new('+name+')'
    })
    const levels = night ? [-18,118] : [118,-18]
    animate('root', levels.map(y => ({
      clipPath: night ? 'inset(0 0 '+(100-y)+'% 0)' : 'inset('+y+'% 0 0 0)'
    })))
    animate('horizon', levels.map(y => ({transform:'translateY('+(y-50)+'vh)'})))
  }).catch(cleanup)
  t.finished.then(cleanup,cleanup)
}
