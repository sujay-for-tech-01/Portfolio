import { icon, bot } from './art.js'
export const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)],
  clamp = (n) => Math.min(1, Math.max(0, n))
export const reduced = matchMedia('(prefers-reduced-motion: reduce)')
export const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
const world = $('.world'),
  glass = $('.glass'),
  bar = $('#bar'),
  menu = $('#startMenu'),
  pal = $('#bot'),
  boot = $('.boot'),
  stage = $('.stage')


pal.innerHTML = bot

const list = { home: 'Start', about: 'About', work: 'Work', music:'Music', arcade: 'Arcade', contact: 'Contact' }
$('.tabs').innerHTML = Object.entries(list)
  .map(
    ([k, t]) =>
      `<button data-go="${k}" aria-label="${t}">${icon(k === 'home' ? 'start' : k)}<span>${t}</span></button>`,
  )
  .join('')
menu.innerHTML =
  '<strong>Sujay OS</strong>' +
  $('.tabs').innerHTML.replace('>Start</', '>Back to desk</') +
  '<button data-edit>' +
  icon('edit') +
  'Edit portfolio</button>'
const sound = $('.sound')
sound.innerHTML = icon('sound')
function clock() {
  $('.clock').textContent = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}
clock()
setInterval(clock, 15000)
let audio
export function beep(f = 450, end = 750, length = 0.09) {
  if (!audio || sound.ariaPressed !== 'true') return
  const o = audio.createOscillator(),
    g = audio.createGain(),
    now = audio.currentTime
  o.type = 'square'
  o.frequency.setValueAtTime(f, now)
  o.frequency.exponentialRampToValueAtTime(end, now + length)
  g.gain.setValueAtTime(0.038, now)
  g.gain.exponentialRampToValueAtTime(0.0001, now + length)
  o.connect(g).connect(audio.destination)
  o.start(now)
  o.stop(now + length)
}
sound.onclick = () => {
  audio ??= new AudioContext()
  audio.resume()
  sound.ariaPressed = sound.ariaPressed === 'false'
}
let w,h,barH,zoomDist,previous
export function measure() {
  w=stage.clientWidth;h=stage.clientHeight
  barH=w<600?42:46
  zoomDist=$('#home').offsetHeight-h
  previous=-1
}
export function destination(id) {
  return id === 'about' ? zoomDist * 0.88 : $('#' + id).offsetTop
}
// Drive navigation explicitly. A long frame during a jump across Work
// should never look like a pause in a manually scrubbed slide.
export let navigating=false
let movement
function cancelMove(){
  cancelAnimationFrame(movement)
  navigating=false
}
for (const event of ['touchstart','wheel','pointerdown']) {
  window.addEventListener(event,cancelMove,{passive:true})
}
window.addEventListener('keydown',e=>{
  if(['PageDown','PageUp','Home','End','ArrowDown','ArrowUp',' '].includes(e.key))cancelMove()
})
export function go(top) {
  cancelMove()
  top=Math.min(top,document.documentElement.scrollHeight-innerHeight)
  const from=scrollY, distance=top-from
  if(reduced.matches||Math.abs(distance)<3){window.scrollTo(0,top);return}
  const tube=from<4&&Math.abs(destination('about')-top)<1
  const duration=tube?1620:Math.min(1210,490+Math.abs(distance)/innerHeight*106)
  let begin
  navigating=true
  function advance(time){
    begin??=time
    const t=clamp((time-begin)/duration)
    const eased=smooth(t)
    window.scrollTo({top:from+distance*eased,behavior:'instant'})
    if(t<1)movement=requestAnimationFrame(advance)
    else navigating=false
  }
  movement=requestAnimationFrame(advance)
}
function startMenu() {
  menu.hidden = !menu.hidden
  if (!menu.hidden) {
    const r = bar.getBoundingClientRect()
    menu.style.left = Math.max(3, Math.min(w - menu.offsetWidth - 4, r.left)) + 'px'
    menu.style.top = Math.max(4, r.top - menu.offsetHeight - 3) + 'px'
  }
}
document.addEventListener('click', (e) => {
  const button = e.target.closest('button')
  if (!e.target.closest('#startMenu,.tabs button:first-child')) menu.hidden = true
  if (!button) return
  const id = button.dataset.go
  if (button === $('.tabs button:first-child')) {
    startMenu()
    return
  }
  menu.hidden = true
  if (id) { if($('.play.active') && id!=='arcade')$('#pause').click(); go(destination(id)) }
  beep(id ? 440 : 600, id ? 920 : 480)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') menu.hidden = true
  if (e.key === 'Enter' && document.activeElement === document.body && scrollY < 8) go(destination('about'))
})
window.addEventListener('scroll', () => (menu.hidden = true), { passive: true })
function mix(a, b, x) {
  return a + (b - a) * x
}
export function reveal(y, dolly) {
  const t = clamp(y / zoomDist / 0.82)
  if (t === previous) return
  previous = t
  const calm=reduced.matches
  const z=calm?0:smooth(t/.81)
  dolly(z,t)
  world.style.visibility=t>=.84?'hidden':'visible'
  $('#roomTools').hidden=t>.05
  const morph=smooth((t-.33)/.25)
  boot.style.setProperty('--crest',calm?0:morph)
  boot.style.setProperty('--fade',1-smooth((t-.185)/.155))
  boot.style.opacity=1-smooth((t-.49)/.16)
  boot.inert=t>.42
  const profile=$('.profile')
  profile.inert=t<.86
  profile.style.visibility=t>.52?'visible':'hidden'
  profile.style.opacity=smooth((t-.52)/.23)
  const valley=$('.valley')
  valley.style.opacity=smooth((t-.585)/.19)
  if(!calm){
   ;['.horizon','.lowPines','.verge'].forEach((sel,i)=>{
    const f=1-smooth((t-.58-i*.042)/.22)
    $(sel).style.transform='translateY('+f*(15+7*i)+'%) scale('+(1+f*.16)+')'
   })
  }
  const panels=all('#about .tape,#about .photo,#about .bio,#about .specs>div,#about .worklink')
  panels.forEach((el,i)=>{
   const f=1-smooth((t-.662-i*.029)/.152)
   el.style.opacity=1-f
   if(!calm)el.style.translate='0 '+f*(i?6:-10)+'vh'
  })
  const fly=smooth((t-.77)/.20)
  bar.style.transform='translateY('+(1-fly)*110+'%)'
  bar.style.opacity=fly
  world.inert=t>.5
  bar.inert=fly<.6
  bar.style.height=barH+'px'
  bar.classList.add('full')
  bar.style.fontSize=(w<358?15:w<740?18:23)+'px'
  $('#miniPlayer').classList.toggle('inside',t>.61)
  const onBar=t>.52,bsize=onBar?(w<700?54:83):Number(pal.dataset.size||54)
  const bx=onBar?w-bsize-16:Number(pal.dataset.x||0)
  const by=onBar?mix(h+5,h-barH-bsize*.74+3,fly):Number(pal.dataset.y||0)
  pal.classList.toggle('onDesk',!onBar)
  pal.style.opacity=onBar?fly:1-smooth((t-.2)/.18)
  pal.inert=t>.38&&t<.76
  Object.assign(pal.style,{width:bsize+'px',transform:'translate3d('+bx+'px,'+by+'px,0)'})
}
export function boomSound(){
  if(!audio||sound.ariaPressed!=='true')return
  const n=Math.floor(.57*audio.sampleRate)
  const sample=audio.createBuffer(1,n,audio.sampleRate)
  const data=sample.getChannelData(0)
  for(let i=0;i<n;i++)data[i]=(Math.random()*2-1)*Math.exp(-6.2*i/n)
  const source=audio.createBufferSource(),filter=audio.createBiquadFilter()
  source.buffer=sample
  filter.frequency.setValueAtTime(3800,audio.currentTime)
  filter.frequency.exponentialRampToValueAtTime(98,audio.currentTime+.45)
  const level=audio.createGain()
  level.gain.value=.38
  source.connect(filter).connect(level).connect(audio.destination)
  source.start()
  beep(176,29,.53)
}
