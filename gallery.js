import { onThemeChange, tone } from './theme.js'
import { $, all, go, destination, reduced, clamp } from './start.js'
import { chapters, data } from './content.js'
import { sprite } from './sprites.js'
import { icon } from './art.js'
const work = $('#work')
work.innerHTML = `<div class="show">
<div class="worknav"><b>WORK</b>${chapters.map((c, i) => `<button data-chapter="${i}">${c.title}</button>`).join('')}</div>
<div class="slides">
${chapters
  .map(
    (c, i) => `<article class="slide">
<div class="workhead"><small>${c.title}</small><h2>${c.headline}</h2></div>
<button class="sprite" data-open="${i}" aria-label="Explore ${c.title}">${sprite(c.art)}</button>
<div class="desc"><p>${c.text}</p><button class="folderLink" data-open="${i}">${icon('work')}${c.title} ↗</button></div>
</article>`,
  )
  .join('')}
<canvas class="scan" width="32" height="32" aria-hidden="true" hidden></canvas>
</div>
<div class="pager"><button aria-label="Previous slide">←</button><output aria-live="polite">01 / 05</output><button aria-label="Next slide">→</button></div>
</div>`
document.body.insertAdjacentHTML(
  'beforeend',
  `<dialog class="folder window"><div class="titlebar">${icon('work')} <span></span><button data-close aria-label="Close folder" class="bevel">×</button></div><div class="files"></div></dialog>`,
)
const show = $('.show'),
  slides = all('.slide'),
  line = $('.scan'),
  folder = $('.folder'),
  files = $('.files'),
  nav = all('.worknav button')
let top,
  unit,
  index = 0,
  prev
export function measureWork() {
  top = work.offsetTop
  unit = (work.offsetHeight - show.offsetHeight) / 4.36
  prev = undefined
}
function chapter(i) {
  if (i < 0) {
    go(destination('about'))
    return
  }
  if (i >= 5) {
    go($('#music').offsetTop)
    return
  }
  go(top + unit * (i + 0.18))
}
// Dither between the two original 32-pixel drawings. Fixed thresholds keep
// every pixel in sync with the scroll position in either direction.
const frames=chapters.map(c=>sprite(c.art,true))
const bits=line.getContext('2d')
const cuts=Array.from({length:1024},(_,i)=>.15+.69*(1-Math.floor(i/32)/31)+.30*(Math.sin(i*761)*.5))
function mosaic(a,p){
  const band=Math.sin(p*Math.PI)
  bits.clearRect(0,0,32,32)
  for(let y=0;y<32;y++)for(let x=0;x<32;x++){
    const i=y*32+x,delta=p-cuts[i]
    const dx=Math.round(Math.sin(23*y+3*p)*band*band*1.65)
    const color=frames[a+(delta>0?1:0)][y][x]
    if(!color)continue
    bits.fillStyle=Math.abs(delta)<.035*band?'#ffd88b':color
    bits.fillRect(x+dx,y,1,1)
  }
}
const accents = {
  light: ['#ae4814','#21654f','#175e80','#a93827','#855122'],
  dark: ['#ffae43','#afd6bc','#8bc9dc','#ff9160','#e6c77c']
}
function setAccent() {
  show.style.setProperty('--accent',tone(accents.light, accents.dark)[index])
}
onThemeChange(setAccent)
let painted=-1
export function scrub(y) {
  const progress=clamp((y-top-unit*.18)/(unit*4))*4
  if(progress===prev)return
  show.style.setProperty('--position',String((progress+1)/5))
  prev=progress
  const step=Math.floor(progress)
  const t=clamp((progress-step-.2)/.6)
  index=Math.round(progress)
  const p=reduced.matches?0:t*t*(3-2*t)
  const split=p>0&&p<1
  const peak=split?Math.sin(Math.PI*p):0
  if(painted!==index){
    painted=index
    slides.forEach((s,i)=>{
      s.hidden=s.inert=i!==index
      nav[i].classList.toggle('chosen',i===index)
      nav[i].setAttribute('aria-pressed',String(i===index))
    })
    $('.pager output').textContent='0'+(index+1)+' / 05'
    setAccent()
  }
  line.hidden=!split
  const active=slides[index]
  if(!active.contains(line))active.querySelector('.sprite').append(line)
  active.classList.toggle('switching',split)
  if(split)mosaic(step,p)
  active.style.setProperty('--soft',peak**3*3.6+'px')
  active.style.setProperty('--fade',1-.93*peak**5)
  active.style.setProperty('--shift',(index===step?-1:1)*peak*14+'px')
}
let gesture
const track=$('.slides')
track.addEventListener('touchstart',e=>{
  const t=e.touches[0]
  gesture=e.touches.length===1?{x:t.clientX,y:t.clientY}:null
},{passive:true})
track.addEventListener('touchcancel',()=>gesture=null)
track.addEventListener('touchend',e=>{
  const g=gesture
  gesture=null
  if(!g||e.touches.length)return
  const t=e.changedTouches[0],dx=t.clientX-g.x,dy=t.clientY-g.y
  if(Math.abs(dx)>38&&Math.abs(dx)>1.55*Math.abs(dy)){
    if(e.cancelable)e.preventDefault()
    chapter(index+(dx<0?1:-1))
  }
},{passive:false})
function showFolder(i, entry = -1) {
  const c = chapters[i]
  const own = data.items.filter((f) => f.chapter === i)
  const items = own.length ? own : c.ideas.map(([art, name, caption]) => ({ art, name, caption }))
  $('.folder .titlebar span').textContent = c.title + ' / ' + (own.length ? 'Projects' : 'Idea book')
  files.replaceChildren()
  const art = (item) => {
    const itemArt = document.createElement('div')
    if (item.src) {
      const im = new Image()
      im.src = item.src
      im.alt = item.name
      itemArt.append(im)
    } else itemArt.innerHTML = sprite(item.art)
    return itemArt
  }
  if (entry < 0) {
    const grid = document.createElement('div')
    grid.className = 'filegrid'
    items.forEach((item, j) => {
      const b = document.createElement('button')
      b.append(art(item), item.name)
      b.onclick = () => showFolder(i, j)
      grid.append(b)
    })
    files.append(grid)
  } else {
    const item = items[entry],
      fig = document.createElement('figure')
    const h = document.createElement('h3'),
      p = document.createElement('p')
    h.textContent = item.name
    p.textContent = item.caption
    fig.append(art(item), h, p)
    files.append(fig)
    const buttons = document.createElement('div')
    buttons.className = 'filectrl'
    for (const [label, n] of [
      ['← Prev', (entry - 1 + items.length) % items.length],
      ['All files', -1],
      ['Next →', (entry + 1) % items.length],
    ]) {
      if (items.length === 1 && n !== -1) continue
      const b = document.createElement('button')
      b.textContent = label
      b.className = 'bevel'
      b.onclick = () => showFolder(i, n)
      buttons.append(b)
    }
    files.append(buttons)
  }
  if (!folder.open) folder.showModal()
  files.scrollTop = 0
}
all('.pager button').forEach((btn, i) => (btn.onclick = () => chapter(index + (i ? 1 : -1))))
document.addEventListener('click', (e) => {
  const b = e.target.closest('button')
  if (b?.dataset.chapter !== undefined) chapter(Number(b.dataset.chapter))
  if (b?.dataset.open !== undefined) showFolder(Number(b.dataset.open))
  if (b?.hasAttribute('data-close')) b.closest('dialog').close()
  if (e.target === folder) {
    const r = folder.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) folder.close()
  }
})
document.addEventListener('keydown', (e) => {
  if (
    document.querySelector('dialog[open]') ||
    scrollY < top - 4 ||
    scrollY > top + work.offsetHeight - show.offsetHeight + 4
  )
    return
  if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
    e.preventDefault()
    chapter(index + (e.key === 'ArrowRight' ? 1 : -1))
  }
})
// Only finish a dissolve when scrolling has actually paused between two icons.
export function finishSlide(direction) {
  const n = (window.scrollY - top) / unit - 0.18,
    part = n - Math.floor(n)
  if (n > 0 && n < 4 && part > 0.2 && part < 0.8) chapter(direction > 0 ? Math.ceil(n) : Math.floor(n))
}
