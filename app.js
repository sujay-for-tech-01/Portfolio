import { wakeProfile } from './about.js'
import { initEditor } from './editor.js'
import './fun.js'
import './pip.js'
import { dolly } from './desk.js'
import './deck.js'
import { measureWork, scrub, finishSlide } from './gallery.js'
import { profile } from './art.js'
import './arcade.js'
import { measure, reveal, reduced, $, all, clamp, smooth, go, destination, navigating } from './start.js'
$('#about').innerHTML = profile()
initEditor()
wakeProfile()
const barButtons = all('.tabs [data-go]'),
  flowers = all('.daisy')
let current = scrollY,
  pending = false,
  last = 0,
  anchors,
  arcadeTop,
  contactTop
function tick(time) {
  const d = scrollY - current,
    delta = Math.min(90, Math.max(8, time - last))
  last = time
  current += Math.abs(d) < 0.3 || reduced.matches ? d : d * (1 - Math.exp(-delta / 54))
  reveal(current, dolly)
  scrub(current)
  if (!reduced.matches) {
    const entering = smooth((arcadeTop - current) / innerHeight)
    const mailing = smooth((contactTop - current) / innerHeight)
    if (current > arcadeTop - innerHeight * 1.12) {
      flowers.forEach((f) => (f.style.rotate = current * 0.11 + 'deg'))
      $('.console').style.transform = 'translateY(' + entering * 95 + 'px) rotate(' + entering * 11 + 'deg)'
      $('.machine').style.transform = 'translateY(' + mailing * 34 + 'px)'
    }
  }
  const active = current + innerHeight >= document.documentElement.scrollHeight - 2 ? 'contact' : anchors.find(([id, y]) => current >= y - innerHeight * 0.3)?.[0]
  $('#bar').classList.toggle('grove',['about','work','music','arcade','contact'].includes(active))
  barButtons.forEach((b) => b.classList.toggle('current', b.dataset.go === active))
  pending = current !== scrollY
  if (pending) requestAnimationFrame(tick)
}
function schedule() {
  if (!pending) {
    pending = true
    last = performance.now() - 16
    requestAnimationFrame(tick)
  }
}
function resize() {
  measure()
  measureWork()
  arcadeTop = $('#arcade').offsetTop
  contactTop = $('#contact').offsetTop
  anchors = [
    ['contact', contactTop],

    ['arcade', arcadeTop],
    ['music', $('#music').offsetTop],
    ['work', $('#work').offsetTop],
    ['about', destination('about')],
  ]
  schedule()
}
let wait,
  lastScroll = scrollY,
  drag = 0
function settle(dir) {
  if (drag || navigating || reduced.matches || document.querySelector('dialog[open]')) return
  const ratio = scrollY / destination('about')
  if (ratio > 0.18 && ratio < 0.91) go(dir > 0 ? destination('about') : 0)
  else finishSlide(dir)
}
window.addEventListener(
  'pointerdown',
  () => {
    drag = 1
    clearTimeout(wait)
  },
  { passive: true },
)
for (const e of ['pointerup', 'pointercancel', 'blur'])
  window.addEventListener(e, () => (drag = 0), { passive: true })
window.addEventListener(
  'scroll',
  () => {
    const delta = scrollY - lastScroll
    if (delta) {
      clearTimeout(wait)
      wait = setTimeout(() => settle(delta), 320)
    }
    lastScroll = scrollY
    schedule()
  },
  { passive: true },
)
window.addEventListener('resize', resize)
document.fonts.ready.then(resize)
resize()

window.started=true
new IntersectionObserver(([entry])=>{
 $('#music').classList.toggle('approaching',entry.boundingClientRect.top>0&&entry.intersectionRatio<.1)
},{threshold:[0,.1]}).observe($('#music'))
