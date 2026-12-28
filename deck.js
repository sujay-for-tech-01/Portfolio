import { $, all, reduced } from './start.js'
import { mountPlayer } from './model.js'
import { scenery } from './desk.js'

import { cover } from './covers.js'
const deck = $('#music'), sound = new Audio(), volume = $('#level')
const songs = [
  ['Midnight Drive','/sound/midnight.mp3','A1','84'],
  ['Tidal Blue','/sound/tidal.mp3','A2','72'],
  ['Late Checkout','/sound/late.mp3','B1','94'],
  ['Dusk Till Dawn','/sound/dusk.mp3','B2','77'],
]
const classics=[
  ['Radiohead','Fake Plastic Trees','1995','AD 90'],
  ['Pink Floyd','Wish You Were Here','1975','D 90'],
  ['David Bowie','Sound and Vision','1977','UD 60'],
  ['The Church','Under the Milky Way','1988','C 90'],
  ['Neil Young','After the Gold Rush','1970','SA 90'],
]
const indicator = '<i class="meter" aria-hidden="true">' + '<i></i>'.repeat(6) + '</i>'
const library=classics.map(([artist,title,year,type])=>({artist,title,year,type}))
for(const [title,url,side,speed] of songs)library.push({artist:'',title,year:'',type:side,url})
library.push({artist:'Local',title:'My audio'})
let classicsMode=false, attaching=9, stacked=false
function rack(){
 const rows=classicsMode?library.slice(0,5):library.slice(5,9)
 $('#classicTab').ariaPressed=classicsMode
 $('#studioTab').ariaPressed=!classicsMode
 $('.rack').innerHTML=rows.map(({artist,title,type,year},i)=>
  `<button class="case case${i}" data-song="${i+(classicsMode?0:5)}">
   <span class="shell"><span class="cover">${cover(i+(classicsMode?0:5),title,artist,year)}</span><i></i><i></i></span>
   <span class="spine"><span class="catalog">SP <b>${type}</b></span>
   <span class="album"><b>${artist}</b><em>${title}</em></span>
   <span class="tempo">${year}</span></span>
   </button>`).join('')
 for(const b of all('.case')){
   b.onclick=()=>select(+b.dataset.song)
   b.onfocus=b.onpointerenter=()=>caption(+b.dataset.song)
 }
 layout()
 $('.rack').classList.toggle('originals',!classicsMode)
 $('#songNote').textContent=classicsMode?'Pick a tape to load your own audio file.':'Choose a cassette to start the player.'
 sync()
}
function caption(n){
 const info=library[n]
 $('.caption').textContent=info?info.title+(info.year?'  /  '+info.year:''):''
}
function layout(){
 $('.rack').classList.toggle('fan',!stacked)
 $('#viewToggle').ariaPressed=stacked
 $('#viewToggle').textContent=stacked?'Fan view':'Stack view'
 const rows=all('.case')
 rows.forEach((b,i)=>{
   const v=i/(rows.length-1)
   b.style.setProperty('--x', (11+78*v)+'%')
   b.style.setProperty('--y', (44-5*Math.sin(Math.PI*v)+12*v)+'%')
   b.style.setProperty('--rz', (22-42*v)+'deg')
   b.style.setProperty('--ry', (57-18*v)+'deg')
 })
}
$('#viewToggle').onclick=()=>{
 const rows=all('.case'), before=rows.map(b=>b.getBoundingClientRect())
 stacked=!stacked
 layout()
 if(reduced.matches)return
 const after=rows.map(b=>b.getBoundingClientRect())
 rows.forEach((b,i)=>{
   const a=before[i],r=after[i]
   const dx=a.left+a.width/2-r.left-r.width/2, dy=a.top+a.height/2-r.top-r.height/2
   b.animate([{translate:dx+'px '+dy+'px',rotate:stacked?'52deg':'-52deg',scale:a.width/r.width+' '+a.height/r.height,opacity:.35},
     {translate:'0px 0px',rotate:'0deg',scale:'1 1',opacity:1}],{duration:550,delay:i*38,fill:'backwards',easing:'cubic-bezier(.2,.72,.28,1)'})
 })
}
$('.rack').onpointermove=e=>{
 if(reduced.matches||stacked||e.pointerType==='touch')return
 const r=e.currentTarget.getBoundingClientRect()
 e.currentTarget.style.setProperty('--tilt',(-18+24*((e.clientY-r.top)/r.height-.5))+'deg')
 e.currentTarget.style.setProperty('--lean',((e.clientX-r.left)/r.width-.5)*22+'deg')
}
$('.rack').onpointerleave=e=>{
 caption(song)
 e.currentTarget.style.removeProperty('--tilt')
 e.currentTarget.style.removeProperty('--lean')
}
$('#classicTab').onclick=()=>{classicsMode=true;rack()}
$('#studioTab').onclick=()=>{classicsMode=false;rack()}
$('.tape-label').innerHTML = indicator + '<span>Mixtapes</span>'
let song = -1, release
sound.loop = true
sound.volume = +volume.value
volume.oninput = () => sound.volume = +volume.value
const disc = $('#turntable'), play = $('#pToggle'), error = $('#tapeError'), file = $('#fileTape')
const player = mountPlayer(disc, () => !sound.paused, command => {
  if (command === 'next') next(1)
  else if (command === 'prev') next(-1)
  else toggle()
})
function sync() {
  const on = !sound.paused && song !== -1
  const name = song === -1 ? 'Mixtapes' : library[song].title
  document.body.classList.toggle('tuned',on)
  caption(song)
  $('#miniPlayer').hidden=song<0
  $('#now').textContent = (song===-1 ? 'Ready to play' : name)
  $('.tape-label span').textContent = name
  for (const b of [play,$('#pMini')]) {
    b.setAttribute('aria-label',on?'Pause music':'Play music')
    b.title=on?'Pause music':'Play music'
    b.innerHTML=on?'<svg viewBox="0 0 20 20"><path d="M4 3h4v14H4zm8 0h4v14h-4z"/></svg>':'<svg viewBox="0 0 20 20"><path d="M4 2L18 10 4 18Z"/></svg>'
  }
  all('.case').forEach(b=>{
    const i=+b.dataset.song, item=library[i]
    b.classList.toggle('selected',song===i)
    b.ariaPressed=on && song===i
    b.ariaLabel=(!item.url?'Choose audio file for ':on && song===i?'Pause ':'Play ')+(item.artist?item.artist+' — ':'')+item.title
    b.title=b.ariaLabel
  })
}
function select(n) {
  const item=library[n]
  if(!item.url){attaching=n;file.click();return}
  error.textContent=''
  if (song!==n || sound.src!==new URL(item.url,location.href).href) {
    sound.pause()
    song = n
    sound.src = item.url
    clearTimeout(release)
    const source=$('[data-song="'+n+'"]') || $('#own')
    const wait=player.swap(n%5,source)
    sound.muted=wait>0
    release=setTimeout(()=>sound.muted=false,wait)
  }
  if (sound.paused) {
    sound.play().catch(e=>{
      if(e.name==='AbortError') return
      error.textContent='Cannot play this file. Choose a new audio file.'
      if(item.url.startsWith('blob:')){
        URL.revokeObjectURL(item.url)
        delete item.url
        if(song===n)song=-1
      }
      sync()
    })
  } else sound.pause()
  sync()
}
function toggle() { if(song<0)next(1);else select(song) }
function next(dir) {
 let list=library.map((item,i)=>item.url?i:-1).filter(n=>n>=0&&n<9)
 const index=list.indexOf(song)
 const n=list[index<0?(dir===1?0:list.length-1):(index+dir+list.length)%list.length]
 if(classicsMode!==(n<5)){classicsMode=n<5;rack()}
 select(n)
}
sound.onplay=sound.onpause=sync
sound.ontimeupdate=()=>{
  const t=Math.floor(sound.currentTime)
  $('#counter').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
}
$('#pPrev').onclick=()=>next(-1)
$('#pNext').onclick=()=>next(1)
play.onclick=$('#pMini').onclick=toggle
$('#own').onclick=()=>{attaching=9;file.click()}
file.onchange=()=>{
  if(!file.files.length)return
  const tape=library[attaching]
  if(tape.url)URL.revokeObjectURL(tape.url)
  const item=file.files[0]
  tape.url=URL.createObjectURL(item)
  if(attaching===9)tape.title=item.name.replace(/\.[^.]*$/,'').slice(0,48)||'My tape'
  file.value=''
  select(attaching)
}
rack()
new IntersectionObserver(([entry])=>{
  if(entry.isIntersecting)player.start()
  else player.stop()
},{rootMargin:'55% 0px'}).observe(deck)
if(location.protocol==='file:' || document.documentElement.hasAttribute('data-portable') || /^\/(index.html)?$/.test(location.pathname)){
  history.scrollRestoration='manual'
  scrollTo(0,0)
  Promise.all([scenery,...['Jersey 10','Press Start 2P','VT323'].map(f=>document.fonts.load('16px "'+f+'"').catch(()=>{}))])
  .then(()=>{
    $('#loadingTape')?.remove()
    $('.stage').classList.add('powered')
  }).catch(()=>window.noSignal('LOAD'))
} else window.noSignal('404')
