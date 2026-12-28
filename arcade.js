import { onThemeChange, tone } from './theme.js'
import { $, all, beep, clamp } from './start.js'
const game = $('#game'),
  ctx = game.getContext('2d'),
  play = $('.play'),
  panel = $('.dialog'),
  start = $('#play'),
  pause = $('#pause')
const keys=new Set()
let sky
function paintSky(){
 sky=ctx.createLinearGradient(0,0,0,270)
sky.addColorStop(0,tone('#b8d8e5', '#101925'));sky.addColorStop(.67,tone('#e3f1f1', '#224345'));sky.addColorStop(1,tone('#ffe5ad', '#c36a3a'))
}
paintSky()
onThemeChange(()=>{paintSky();draw()})
const colors=['#f86f42','#ffa741','#ffdb7d','#89d9bc','#55aab0','#9e99d8']
let running=false,last,frame,x,target,ball,points,lives,level,blocks,drops,sparks,wide,delay,trail
function launch(){
 ball={x,y:224,vx:(level%2?83:-83),vy:-142-level*18}
 delay=.85;trail=[]
}
function stage(){
 x=target=160;wide=0;drops=[];sparks=[];blocks=[]
 for(let j=0;j<level+3;j++)for(let i=0;i<9;i++){
  if(level===2&&j%2===0&&i%2||level===3&&Math.abs(i-4)+j<3)continue
  blocks.push({x:17+i*32,y:38+j*14,c:colors[j],gold:(i+2*j+level)%11===0})
 }
 launch()
}
function reset(){points=0;lives=3;level=1;stage()}
function rect(x,y,w,h,c){
 ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)
}
function draw(){
 rect(0,0,320,270,sky)
 for(let i=1;i<85;i++)rect((i*157)%319,(i*i*37)%257,i%4?1:2,1,'#fff5cd92')
 for(let i=0;i<80;i++)rect(i*4,248+Math.sin(i*.32)*9+Math.cos(i*.8)*4,4,40,tone('#87a5aa', '#162a2c'))
 for(const b of blocks){
  rect(b.x,b.y,30,12,tone('#425262', '#141c26'))
  rect(b.x,b.y,30,10,b.c)
  rect(b.x+1,b.y,28,2,'#fff7')
  if(b.gold)rect(b.x+13,b.y+3,4,4,'#704120')
 }
 for(const d of drops){rect(d.x-6,d.y-4,12,8,'#ffb72b');rect(d.x-4,d.y-1,8,2,'#6c4718')}
 for(const p of sparks)rect(p.x,p.y,2,2,p.c)
 trail.forEach((p,i)=>rect(p.x-2,p.y-2,4,4,tone('rgba(45,93,121,', 'rgba(255,238,163,')+i*.075+')'))
 rect(ball.x-3,ball.y-3,7,7,tone('#1f3948', '#fffbe4'))
 const w=wide>0?94:60
 rect(x-w/2,233,w,8,'#18242a')
 rect(x-w/2,232,w,6,wide>0?'#ffc141':tone('#16606a', '#74e7d2'))
 rect(x-w/2+4,232,w-8,2,'#fffbeb')
 $('#points').textContent=String(points).padStart(4,'0')
 $('#timer').textContent='♥'.repeat(lives)+'   '+level+'/3'
}
function status(message,label){
 running=false;keys.clear();cancelAnimationFrame(frame)
 pause.hidden=true;play.classList.remove('active')
 $('#result').textContent=message;start.textContent=label;panel.hidden=false
}
function step(dt){
 const dir=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'))
 if(dir)target=x+dir*dt*290
 wide=Math.max(0,wide-dt)
 const half=wide?47:30
 x=Math.max(half,Math.min(320-half,x+Math.sign(target-x)*Math.min(dt*630,Math.abs(target-x))))
 if(delay>0){delay-=dt;ball.x=x;return}
 const b=ball
 const oldY=b.y
 b.x+=b.vx*dt;b.y+=b.vy*dt
 if(b.x<4||b.x>316){b.vx*=-1;b.x=Math.min(316,Math.max(4,b.x))}
 if(b.y<26){b.vy=Math.abs(b.vy);b.y=26}
 if(oldY<229&&b.y>=229&&Math.abs(b.x-x)<=half+3){
  const angle=(b.x-x)/half*1.01,s=174+level*21
  b.vx=Math.sin(angle)*s;b.vy=-Math.cos(angle)*s
  b.y=228;beep(240,420,.06)
 }
 if(b.y>274){
  if(!--lives){status('SCORE '+points,'PLAY AGAIN');return}
  beep(270,100);launch();return
 }
 const hit=blocks.find(k=>Math.abs(b.x-k.x-15)<18&&Math.abs(b.y-k.y-5)<8)
 if(hit){
  blocks.splice(blocks.indexOf(hit),1)
  if(Math.abs(oldY-hit.y-5)>=8)b.vy*=-1
  else b.vx*=-1
  points+=10;beep(510,820,.065)
  for(let i=0;i<10;i++)sparks.push({x:b.x,y:b.y,vx:Math.random()*145-72,vy:-Math.random()*108,t:.42,c:hit.c})
  if(hit.gold)drops.push({x:hit.x+15,y:hit.y})
  if(!blocks.length){
   if(level===3)status('YOU WIN!','PLAY AGAIN')
   else{level++;stage()}
   return
  }
 }
 drops=drops.filter(d=>{
  d.y+=dt*97
  if(d.y>=228&&d.y<=240&&Math.abs(x-d.x)<=half+5){wide=9;beep(500,1250);return false}
  return d.y<274
 })
 sparks=sparks.filter(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=360*dt;return (p.t-=dt)>0})
}
function update(now){
 let time=Math.min(.08,(now-last)/1000)
 last=now
 trail.push({...ball});if(trail.length>7)trail.shift()
 while(time>0&&running){step(Math.min(time,.005));time-=.005}
 draw()
 if(running)frame=requestAnimationFrame(update)
}
start.onclick=()=>{
 if(start.textContent!=='RESUME')reset()
 panel.hidden=true;running=true;pause.hidden=false
 play.classList.add('active');game.focus({preventScroll:true})
 last=performance.now();frame=requestAnimationFrame(update)
}
reset()
function stop() {
  if (running) status('PAUSED', 'RESUME')
}
pause.onclick = stop
window.addEventListener('blur', stop)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop()
})
new IntersectionObserver(
  (entries) => {
    if (entries[0].intersectionRatio < 0.55) stop()
  },
  { threshold: 0.55 },
).observe(game)
window.addEventListener('keydown', (e) => {
  if (!running) return
  if (e.key === 'Escape' || (e.code === 'Space' && !e.target.closest('button'))) {
    e.preventDefault()
    stop()
  }
  if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
    e.preventDefault()
    keys.add(e.key)
  }
})
window.addEventListener('keyup', (e) => keys.delete(e.key))
function move(e) {
  const r = game.getBoundingClientRect()
  target = clamp((e.clientX - r.left) / r.width) * 320
}
game.onpointerdown = (e) => {
  if (running) {
    game.setPointerCapture(e.pointerId)
    move(e)
  }
}
game.onpointermove = (e) => {
  if (running) move(e)
}
draw()

const pad = $('#draw'),
  brush = pad.getContext('2d'),
  palette = $('#palette'),
  instructions = $('#instructions')
const intro = instructions.textContent
all('.modes button').forEach(
  (btn, i) =>
    (btn.onclick = () => {
      stop()
      all('.modes button').forEach((b) => (b.ariaPressed = b === btn))
      play.hidden = !!i
      $('.studio').hidden = !i
      instructions.textContent = i
        ? 'Pick a colour and draw on the 16 × 16 canvas. Use white to erase, then save your pixel art.'
        : intro
    }),
)
const paints = [
  '#221e25',
  '#fd5a46',
  '#ff942e',
  '#ffc567',
  '#00995f',
  '#058cd7',
  '#244d55',
  '#fb7da8',
  '#fff',
]
let paint = paints[0],
  history = [],
  cursor = [7, 7],
  prev
paints.forEach((color, i) => {
  const b = document.createElement('button')
  b.style.background = color
  b.ariaLabel = ['Ink', 'Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Violet', 'Pink', 'White eraser'][i]
  b.ariaPressed = !i
  b.onclick = () => {
    paint = color
    all('#palette button').forEach((el) => (el.ariaPressed = el === b))
  }
  palette.append(b)
})
function clear() {
  brush.fillStyle = '#fff'
  brush.fillRect(0, 0, 16, 16)
}
function remember() {
  history.push(brush.getImageData(0, 0, 16, 16))
  if (history.length > 50) history.shift()
}
function dot(a, b) {
  brush.fillStyle = paint
  brush.fillRect(a, b, 1, 1)
}
function stroke(e) {
  const r = pad.getBoundingClientRect()
  const a = Math.floor(((e.clientX - r.left) / r.width) * 16),
    b = Math.floor(((e.clientY - r.top) / r.height) * 16)
  if (a < 0 || b < 0 || a > 15 || b > 15) {
    prev = null
    return
  }
  const [u, v] = prev || [a, b],
    steps = Math.max(1, Math.abs(u - a), Math.abs(v - b))
  for (let i = 1; i <= steps; i++)
    dot(Math.round(u + ((a - u) * i) / steps), Math.round(v + ((b - v) * i) / steps))
  prev = [a, b]
}
pad.onpointerdown = (e) => {
  pad.setPointerCapture(e.pointerId)
  remember()
  prev = null
  stroke(e)
}
pad.onpointermove = (e) => {
  if (pad.hasPointerCapture(e.pointerId)) stroke(e)
}
pad.onkeydown = (e) => {
  if (e.code === 'Space') {
    e.preventDefault()
    remember()
    dot(...cursor)
  }
  if (!e.key.startsWith('Arrow')) return
  e.preventDefault()
  const i = ['ArrowLeft', 'ArrowRight'].includes(e.key) ? 0 : 1
  cursor[i] = (cursor[i] + (['ArrowLeft', 'ArrowUp'].includes(e.key) ? 15 : 1)) % 16
  pad.parentElement.style.setProperty('--cx', cursor[0])
  pad.parentElement.style.setProperty('--cy', cursor[1])
}
$('#undo').onclick = () => {
  if (history.length) brush.putImageData(history.pop(), 0, 0)
}
$('#clear').onclick = () => {
  remember()
  clear()
}
$('#save').onclick = () => {
  const out = document.createElement('canvas')
  out.width = out.height = 512
  const c = out.getContext('2d')
  c.imageSmoothingEnabled = false
  c.drawImage(pad, 0, 0, 512, 512)
  const link = document.createElement('a')
  link.download = 'pixel-art.png'
  link.href = out.toDataURL()
  link.click()
}
clear()

