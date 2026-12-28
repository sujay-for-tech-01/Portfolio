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
  apply()
  try {
    localStorage.setItem(key, dark ? 'dark' : 'light')
  } catch { /* Keep the current selection in memory. */ }
})

// Canvas scenes use the same mode as the DOM, without restarting the app.
export const tone = (light, night) => dark ? night : light
export function onThemeChange(paint) {
  subscribers.add(paint)
}
