import { $, all, beep, reduced, boomSound } from './start.js'
const pip = $('#bot')
const colors = ['#ffc53a', '#fb86ad', '#3fcd89', '#70b9fd', '#b49bfa']
const tip = ['#fa5b49', '#552cb7', '#ffb830', '#ea6248', '#14b475']
document.body.insertAdjacentHTML(
  'beforeend',
  `<aside id="pipMenu" class="window" hidden><div class="titlebar">Pip.exe<button class="bevel" aria-label="Close Pip">×</button></div><p role="status">Hi, I’m Pip! Pick my colour.</p><div class="paint">${colors.map((c, i) => `<button aria-label="${['Yellow', 'Pink', 'Green', 'Blue', 'Purple'][i]}" style="background:${c}"></button>`).join('')}</div><button id="catch" class="bevel">Catch me!</button> <button class="bevel" data-go="arcade">Arcade ↗</button></aside>
<div class="chase" hidden><div><span></span> <button aria-label="End game">×</button></div></div>`,
)
const panel = $('#pipMenu'),
  chase = $('.chase'),
  message = $('.chase span')
let count = 0,
  playing = false
function color(i) {
  document.body.style.setProperty('--bot', colors[i])
  document.body.style.setProperty('--tip', tip[i])
  all('.paint button').forEach((e, j) => (e.ariaPressed = i === j))
  try {
    localStorage.setItem('pipColour', String(i))
  } catch {}
}
try {
  color(Number(localStorage.getItem('pipColour')) || 0)
} catch {
  color(0)
}
all('.paint button').forEach((e, i) => (e.onclick = () => color(i)))
let blast, cool
function kaboom(rect){
  boomSound()
  const layer=document.createElement('div')
  blast=layer
  layer.className='blast'
  layer.ariaHidden='true'
  document.body.append(layer)
  const x=rect.left+rect.width/2,y=rect.top+rect.height/2
  const radius=Math.hypot(innerWidth,innerHeight)
  const center=document.createElement('div')
  center.className='shock'
  center.style.cssText='left:'+x+'px;top:'+y+'px'
  layer.append(center)
  center.animate([{scale:'.15',opacity:1},{scale:String(radius/55),opacity:0}],{duration:730,fill:'both',easing:'ease-out'})
  const colors=['var(--bot)','#ffe483','#fd5a46','#74d7ff','#fff7b8','#e95939']
  for(let i=0;i<100;i++){
    const part=document.createElement('i')
    part.style.left=x+'px'
    part.style.top=y+'px'
    const a=i*2.4,d=radius*(.23+Math.random()*.93)
    if(i<16){
      const sprite=pip.querySelector('svg').cloneNode(true)
      const l=i%4*25,t=Math.floor(i/4)*25
      sprite.style.clipPath='inset('+t+'% '+(75-l)+'% '+(75-t)+'% '+l+'%)'
      part.className='shell'
      part.append(sprite)
    }else{
      part.style.background=colors[i%colors.length]
      if(i%4===1)part.className='sparklet'
      if(i%5===1)part.className='bolt'
    }
    layer.append(part)
    const rot=Math.round(Math.random()*740)-370
    const frames=[]
    for(let k=0;k<=18;k++){
      const t=k/18,dist=d*(1-(1-t)**2.6)
      frames.push({
        transform:'translate('+Math.cos(a)*dist+'px,'+(Math.sin(a)*dist+innerHeight*.65*t*t)+'px) rotate('+rot*t+'deg) scale('+(i<16?1+1.75*Math.sin(t*Math.PI):1.5-t)+')',
        opacity:Math.min(1,(1-t)*4)
      })
    }
    part.animate(frames,{duration:900+Math.random()*880,delay:i<16?0:Math.random()*100,fill:'both'})
  }
  layer.insertAdjacentHTML('beforeend','<strong>BOOM!</strong>')
  setTimeout(()=>layer.remove(),1900)
}
function hide() {
  clearTimeout(cool)
  blast?.remove()
  pip.classList.remove('popped')
  panel.classList.remove('winner')
  $('#catch').textContent = 'Catch me!'

  panel.hidden = true
}
$('#pipMenu .titlebar button').onclick = hide
function move() {
  const dx = (innerWidth - 100) * (0.07 + 0.86 * Math.random()),
    dy = 80 + Math.max(0, innerHeight - 211) * Math.random()
  pip.style.setProperty('--jump', 'translate(' + dx + 'px,' + dy + 'px)')
}
function end(won = false) {
  const position=pip.getBoundingClientRect()
  playing = false
  chase.hidden = true
  pip.classList.remove('playing')
  if (won) {
    panel.querySelector('p').innerHTML = '<strong>BOOM!</strong>5 out of 5! Pip needs a reboot.'
    $('#catch').textContent = 'Reboot Pip'
    pip.classList.add('popped')
    const finish=()=>{panel.classList.add('winner');open()}
    if (reduced.matches) finish()
    else {
      kaboom(position)
      cool=setTimeout(finish,1100)
    }
  }
}
function open() {
  const rect = pip.getBoundingClientRect()
  panel.hidden = false
  if (panel.classList.contains('winner')) {
    panel.style.left = panel.style.top = '50%'
    $('#catch').focus({preventScroll:true})
    return
  }
  panel.style.left =
    Math.min(innerWidth - panel.offsetWidth - 8, Math.max(8, rect.x + rect.width - panel.offsetWidth)) + 'px'
  panel.style.top =
    (rect.y > panel.offsetHeight + 10
      ? rect.y - panel.offsetHeight - 3
      : Math.min(innerHeight - panel.offsetHeight - 8, rect.bottom + 5)) + 'px'
}
function begin() {
  hide()
  playing = true
  count = 0
  message.textContent = 'Catch Pip 0 / 5'
  pip.classList.add('playing')
  chase.hidden = false
  move()
}
pip.onclick = () => {
  if (playing) {
    count++
    message.textContent = 'Catch Pip ' + count + ' / 5'
    beep(600 + 130 * count, 960)
    if (count === 5) end(true)
    else move()
  } else if (panel.hidden) {
    panel.querySelector('p').textContent = 'Hi, I’m Pip! Pick my colour.'
    open()
  } else hide()
}
document.addEventListener(
  'pointermove',
  (e) => {
    if (reduced.matches) return
    const r = pip.getBoundingClientRect()
    const x = e.clientX - r.left - r.width / 2,
      y = e.clientY - r.top - r.height * 0.56
    const len = Math.max(54, Math.hypot(x, y))
    $('#bot .pupils').style.transform = 'translate(' + (x * 5) / len + 'px,' + (y * 4) / len + 'px)'
  },
  { passive: true },
)
$('#catch').onclick = begin
$('.chase button').onclick = () => end()
document.addEventListener('click', (e) => {
  if(e.target.closest('.blast')) return
  if (!e.target.closest('#bot,#pipMenu') || e.target.closest('[data-go]')) hide()
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    hide()
    end()
  }
})
window.addEventListener(
  'scroll',
  () => {
    hide()
    if (playing) end()
  },
  { passive: true },
)
window.addEventListener('resize', () => {
  hide()
  end()
})

// Keep the pet in the chosen spot as the user moves between windows.
// Its physical counterpart on the monitor stays part of the desk.
let hold, spot, dragged=false
const home=document.createElement('button')
home.className='bevel resetPip'
home.textContent='Reset position'
home.hidden=true
panel.append(home)
function dock(){
  const w=pip.offsetWidth,h=pip.offsetHeight
  const maxX=Math.max(0,innerWidth-w-4), maxY=Math.max(0,innerHeight-$('#bar').offsetHeight-h-5)
  if(spot){
    pip.style.setProperty('--petX',Math.max(0,Math.min(maxX,spot.x))+'px')
    pip.style.setProperty('--petY',Math.max(0,Math.min(maxY,spot.y))+'px')
  }
  pip.classList.toggle('parked',!!spot)
  home.hidden=!spot
}
function place(x,y){
  spot={x,y};dock()
}
home.onclick=()=>{spot=null;dock();hide()}
pip.addEventListener('pointerdown',e=>{
  dragged=false
  if(!e.isPrimary||e.button!==0||playing||pip.classList.contains('onDesk'))return
  const r=pip.getBoundingClientRect()
  hold={id:e.pointerId,x:e.clientX,y:e.clientY,left:r.left,top:r.top}
  pip.setPointerCapture(e.pointerId)
})
pip.addEventListener('pointermove',e=>{
  if(!hold||e.pointerId!==hold.id)return
  const dx=e.clientX-hold.x,dy=e.clientY-hold.y
  if(!dragged&&Math.hypot(dx,dy)<6)return
  if(!dragged){hide();pip.classList.add('carried')}
  dragged=true;place(hold.left+dx,hold.top+dy)
})
pip.onlostpointercapture=()=>{hold=null;pip.classList.remove('carried')}
pip.addEventListener('click',e=>{
  if(dragged&&e.detail){e.preventDefault();e.stopImmediatePropagation();dragged=false}
},true)
pip.ondragstart=()=>false
pip.addEventListener('keydown',e=>{
  if(playing||pip.classList.contains('onDesk'))return
  const v={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
  if(!v)return
  e.preventDefault();e.stopPropagation()
  hide()
  const r=pip.getBoundingClientRect()
  place(r.left+v[0]*24,r.top+v[1]*24)
})
window.addEventListener('resize',()=>requestAnimationFrame(dock))
new ResizeObserver(()=>{if(!playing&&!pip.classList.contains('onDesk'))dock()}).observe(pip)
