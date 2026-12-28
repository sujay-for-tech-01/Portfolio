import {morning} from './dawn.js'
import {colliders} from './solid.js'
import { $,reduced,beep,go,destination,clamp,smooth } from './start.js'
import {room,camera,v,pose,project,front,tube} from './room.js'
import {Raycaster,Plane} from 'three'

const world=$('.world'),canvas=$('#roomDepth'),screen=$('.glass'),light=$('#lamp')
const restore=$('#restore'),tooltip=$('#tooltip'),pip=$('#bot')
const dawn=morning(world,redraw)
const bounds=(a,min,max)=>Math.max(min,Math.min(max,a))
let stage,width=1,height=1,zoom=0,scrollPhase=0,focus=1,pan=0,drag,lit=false,lightValue=0,scheduled,dirty=false
const pointers={Lamp:light,Clock:$('#alarm'),Keys:$('#wake'),Tapes:$('#deskTapes'),Pip:pip}
function projectDisplay(points,W,H){
  const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=points
  const dx=x0-x1+x2-x3,dy=y0-y1+y2-y3
  const den=(x1-x2)*(y3-y2)-(x3-x2)*(y1-y2)
  const g=(dx*(y3-y2)-dy*(x3-x2))/den,h=(dy*(x1-x2)-dx*(y1-y2))/den
  return 'matrix3d('+[(x1-x0+x1*g)/W,(y1-y0+y1*g)/W,0,g/W,(x3-x0+x3*h)/H,(y3-y0+y3*h)/H,0,h/H,0,0,1,0,x0,y0,0,1]+')'
}
const curtain=$('#curtain'),tiles=$('#clockTiles')
let shut=false,closed=0,wind=0,curtainFrame,physics
function switchDrape(force){
 shut=typeof force==='boolean'?force:!shut
 curtain.ariaPressed=String(shut)
 curtain.ariaLabel=curtain.title=shut?'Open curtains':'Close curtains'
 const from=closed,start=performance.now()
 cancelAnimationFrame(curtainFrame)
 const run=now=>{
  const t=reduced.matches?1:clamp((now-start)/1320)
  closed=from+(Number(shut)-from)*smooth(t/.9)
  wind=t===1?0:Math.sin(Math.PI*t)*Math.sin(7*t)
  if(stage){stage.cloth.shut=closed;stage.cloth.breeze=wind}
  redraw()
  if(t<1)curtainFrame=requestAnimationFrame(run)
 }
 run(start)
}
curtain.onclick=()=>switchDrape()
function clock(){
 const text=new Date().toTimeString().slice(0,5)
 if(text!==tiles.ariaLabel){
  tiles.ariaLabel=text
  tiles.innerHTML=[...text].map((a,i)=>i===2?'<b>:</b>':'<i>'+a+'</i>').join('')
 }
}
clock();setInterval(clock,1000)
function face(){
 const anchor=v(-5.666,2.439,-1.597).add(stage?.objects.Clock.position||v())
 const pt=(x,y)=>project(anchor.clone().add(v(.97134*x+.14453,y,-.2377*x+.5906)),width,height)
 tiles.style.transform=projectDisplay([pt(-1.147,.383),pt(1.147,.383),pt(1.147,-.383),pt(-1.147,-.383)],366,122)
 tiles.hidden=scrollPhase>.45
}
function align(){
 dawn.fit(stage,width,height,closed,scrollPhase,projectDisplay)
 face()
 const shift=stage?.objects.Station.position||v()
 const corners=front.map(p=>project(p.clone().add(shift),width,height))
 const W=640,H=391
 Object.assign(screen.style,{width:W+'px',height:H+'px',transform:projectDisplay(corners,W,H)})
 if(scrollPhase>.1)return
 if(!stage){
   const x=width*.592+world.offsetLeft,y=height/2-width*.195+world.offsetTop
   Object.assign(pip.dataset,{x:x-width*.037,y:y-width*.046,size:width*.074})
   for(const [el,start] of [[light,.18],[$('#alarm'),-.009],[$('#deskTapes'),.061],[$('#wake'),.163]]){
     const size=el===light?.252:el===$('#wake')?.11:.082
     el.style.top=height/2+width*(start-(el===light?.201:0))+'px'
     el.style.height=width*size+'px'
   }
 }
 if(stage){
  for(const [name,b] of Object.entries(pointers)){
    const o=stage.objects[name]
    if(!o)continue
    o.updateMatrixWorld();const box=o.userData.box.clone().applyMatrix4(o.matrixWorld)
    const mid=box.getCenter(v()),size=box.getSize(v())
    const [x,y]=project(mid,width,height)
    const [l]=project(mid.clone().sub(v(size.x/2,0,0)),width,height)
    const [,t]=project(mid.clone().add(v(0,size.y/2+size.z*.16,0)),width,height)
    const w=Math.max(22,2*(x-l)),h=Math.max(20,2*(y-t))
    if(b===pip){
     Object.assign(pip.dataset,{x:x-w/2+world.offsetLeft,y:y-h/2+world.offsetTop,size:w})
     if(pip.classList.contains('onDesk'))Object.assign(pip.style,{transform:'translate3d('+pip.dataset.x+'px,'+pip.dataset.y+'px,0)',width:w+'px'})
    }else Object.assign(b.style,{left:x-w/2+'px',top:y-h/2+'px',width:w+'px',height:h+'px'})
  }
 }
}
function draw(shadows=false){
 if(width<=1)return
 const full=stage&&!stage.low
 const off=stage?.objects.Station.position||v()
 const t=full?1-Math.pow(1-zoom,1.55):0
 if(full&&width>innerWidth)world.style.left=(innerWidth-width)/2-pan*(1-t)+'px'
 pose(t,width,height,0,off)
 if(stage&&(!zoom||full||shadows)){
   if(!stage.low||!restore.hidden||drag?.name==="Chain"||lightValue>.0001||closed>.0001||Math.abs(wind)>.001){dawn.paint(stage,shadows);world.classList.add('painted')}
   else world.classList.remove('painted')
 }
 if(!stage||!full){
   const [x,y]=project(tube.clone().add(off),width,height)
   const target=Math.max(width/Math.abs(project(front[1],width,height)[0]-project(front[0],width,height)[0]),height/Math.abs(project(front[3],width,height)[1]-project(front[0],width,height)[1]))*1.24
   world.style.transformOrigin=x+'px '+y+'px'
   world.style.transform='translate3d('+(width/2-x+pan)*zoom+'px,'+(height/2-y)*zoom+'px,0) scale('+Math.pow(target,zoom)+')'
 }else world.style.transform='none'
 align()
}
function redraw(shadows=false){
 dirty||=shadows
 if(!scheduled)scheduled=requestAnimationFrame(()=>{scheduled=0;draw(dirty);dirty=false})
}
function setPan(n){
 const w=$('.stage').clientWidth
 const edge=Math.max(0,(width-w)/2)
 pan=bounds(n,-edge,edge)
 world.style.left=(w-width)/2-pan+'px'
 $('#leftDesk').disabled=pan<=-edge
 $('#rightDesk').disabled=pan>=edge
}
for(const sign of [-1,1]){
 $(sign<0?'#leftDesk':'#rightDesk').onclick=()=>{
  world.classList.add('panning')
  setPan(pan+sign*(width-$('.stage').clientWidth)/2)
  align()
  setTimeout(()=>world.classList.remove('panning'),420)
 }
}
function fit(){
 dawn.clear()
 const el=$('.stage'),w=el.clientWidth,h=el.clientHeight
 if(!w||!h)return
 const mobile=w/h<1.425
 if(!mobile)pan=0
 width=mobile?Math.max(w,h*(focus?(w/h<.68?1.31:1.425):1.025)):w
 $('#closer').textContent=focus?(w/h<1.025?'− Wider':'− Full desk'):'＋ Zoom'
 height=Math.min(h,width*.983)
 const ref=Math.min(width,h*1.81)
 const photo=$('#roomPhoto')
 const widescreen=w/h>=16/9&&w/h<=1.81
 const size=ref*(widescreen?1:1.4)
 const photoH=size*(widescreen?9/16:2048/2814)
 Object.assign(photo.style,{width:size+'px',left:(width-size)/2+'px',height:photoH+'px',top:(height-photoH)/2+'px'})
 setPan(pan)
 Object.assign(world.style,{width:width+'px',height:height+'px',top:(h-height)/2+'px'})
 stage?.resize(width,height);draw(true)
}
export function dolly(z,t){
 if(!t&&!zoom&&width>1)return
 dawn.clear()
 zoom=z;scrollPhase=t
 tooltip.hidden=true
 canvas.style.touchAction=t>.045?'pan-y':''
 if(t<.95)draw()
}
window.addEventListener('resize',fit)
fit()
const models=room(canvas).then(obj=>{
 stage=obj
 physics=colliders(stage.objects)
 stage.cloth.shut=closed;stage.cloth.breeze=wind
 stage.light.value=lightValue
 fit()
 world.classList.add('ready3D');world.classList.toggle('eco',obj.low)
 if(!obj.low)canvas.addEventListener('webglcontextlost',()=>{world.classList.remove('ready3D');stage=null;fit()})
}).catch(e=>console.warn('Using the cached studio view.',e.message))
export const scenery=Promise.race([$('#roomPhoto').decode().catch(()=>models),models.then(()=>stage||$('#roomPhoto').decode())])
function locate(x,y){
 const r=world.getBoundingClientRect()
 return [(x-r.left)*width/r.width,(y-r.top)*height/r.height]
}
function at(x,y){
 if(!stage)return
 const [a,b]=locate(x,y)
 // The fine bead chain has a larger invisible grab radius.
 const f=stage.objects.Chain
 const [u,q]=project(f.userData.box.getCenter(v()).applyMatrix4(f.matrixWorld),width,height)
 if(Math.abs(a-u)<Math.max(width*.016,12)&&Math.abs(b-q)<Math.max(width*.062,22))return 'Chain'
 const hit=stage.hits(a,b)?.name
 if(hit)return hit
 const ray0=new Raycaster()
 ray0.setFromCamera({x:2*a/width-1,y:1-2*b/height},camera)
 const win=ray0.ray.intersectPlane(new Plane(v(0,0,1),3.55),v())
 if(win&&win.y>4.21&&win.x>-6.88&&win.x<8.93)return 'DrapeR' 
}
const ray=new Raycaster(),floor=new Plane(v(0,1,0),0)
function ground(x,y,h){
 const [a,b]=locate(x,y)
 ray.setFromCamera({x:a*2/width-1,y:1-b*2/height},camera)
 floor.constant=-h
 return ray.ray.intersectPlane(floor,v())
}
let lightFrame
function pull(stretch){
 if(!stage)return
 const {Lamp,Chain}=stage.objects
 const y=Chain.userData.box.max.y
 Chain.scale.y=1+stretch
 Chain.position.copy(Lamp.position);Chain.position.y-=y*stretch
 redraw()
}
function toggle(){
 lit=!lit
 light.ariaPressed=String(lit)
 world.classList.toggle('lit',lit)
 beep(lit?760:460,lit?550:280)
 cancelAnimationFrame(lightFrame)
 const from=lightValue,start=performance.now()
 function tick(now){
   const t=reduced.matches?1:clamp((now-start)/535)
   lightValue=from+(Number(lit)-from)*smooth(t/.8)
   if(stage)stage.light.value=lightValue
   pull(.156*Math.sin(t*Math.PI*2.4)*(1-t))
   if(t<1)lightFrame=requestAnimationFrame(tick)
 }
 tick(start)
}
light.onclick=toggle
let clockTime
$('#alarm').onclick=()=>{
 const time=$('#alarm time')
 time.textContent=new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})
 time.classList.add('shown');beep(640,1010)
 clearTimeout(clockTime);clockTime=setTimeout(()=>time.classList.remove('shown'),3100)
}
let swipe
screen.addEventListener('touchstart',e=>{const touch=e.touches[0];swipe={x:touch.clientX,y:touch.clientY,left:pan}},{passive:true})
screen.addEventListener('touchmove',e=>{
 if(!swipe||width<=innerWidth||scrollPhase>.04)return
 const touch=e.touches[0],dx=touch.clientX-swipe.x
 if(Math.abs(dx)>Math.abs(touch.clientY-swipe.y)&&Math.abs(dx)>7){
  if(e.cancelable)e.preventDefault()
  setPan(swipe.left-dx);align()
 }
},{passive:false})
screen.onclick=e=>{
 if(!e.target.closest('.enter')&&(!swipe||e.detail===0||Math.hypot(e.clientX-swipe.x,e.clientY-swipe.y)<10))go(destination('about'))
 swipe=null
}
const names={Station:'Move monitor',Taxi:'Toy car',Racer:'Mini car',Hand:'Robotic hand',Pip:'Pip',Tapes:'Mixtapes',Clock:'Clock',Lamp:'Lamp · drag to move',Chain:'Pull for light',Coffee:'Coffee',Camera:'35 mm',Keys:'Keyboard',Mouse:'Mouse',Mat:'Desk mat',Sketch:'Sketchbook',Board:'Circuit board',Succulent:'Golden pothos',C90:'Side A',Brushes:'Pencils'}
const books=['Dune','1984','The Hobbit','Cosmos','Frankenstein','The Shining','The Martian','Dracula','Ikigai']
function label(n){return n?.startsWith('Drape')?(shut?'Open curtains':'Close curtains'):names[n]||(/Book/.test(n)?books[n.slice(4)]:/Print/.test(n)?'Design':/Volume/.test(n)?'Book':'')}
function action(name){
 if(name.startsWith('Book'))return inspectBook(Number(name.slice(4)))
 if(name==='Chain'||name==='Lamp')toggle()
 else if(name==='Pip')setTimeout(()=>pip.click(),0)
 else if(name==='Clock')$('#alarm').click()
 else if(name==='Tapes'||name==='C90')go(destination('music'))
 else if(['Station','Keys','Mouse'].includes(name))go(destination('about'))
 else if(['Racer','Taxi','Hand','Board','Sketch','Brushes','Camera'].includes(name)||name.startsWith('Print')){
  const i=['Racer','Taxi','Hand','Board'].includes(name)?0:['Sketch','Brushes'].includes(name)?1:2
  $('.worknav [data-chapter="'+i+'"]').click()
 }
}
function reset(){
 if(!stage)return
 for(const obj of Object.values(stage.objects)){obj.position.set(0,0,0);obj.updateMatrixWorld()}
 stage.objects.Chain.scale.y=1
 restore.hidden=true;redraw(true)
}
restore.onclick=reset
$('#closer').onclick=e=>{
 focus=1-focus;pan=0
 e.currentTarget.ariaPressed=String(!!focus)
 e.currentTarget.textContent=focus?'− Full desk':'＋ Zoom'
 fit()
}
function place(d,x,y){
 const point=ground(x,y,d.plane)
 if(!point)return
 if(d.move(point.sub(d.point)))restore.hidden=false
 redraw(true)
}
// Limit the desk to visible, recoverable destinations. Portrait view
// uses the whole pannable surface, including the extra foreground.
function visiblePoint(center){
 const [x,y]=project(center,width,height)
 return x>=14&&x<=width-14&&y>=18&&y<=height-24
}
function grab(e){
 dawn.clear()
 if(drag||!stage||scrollPhase>.045||!e.isPrimary||e.button!==0)return
 const name=e.currentTarget===screen?'Station':at(e.clientX,e.clientY)
 if(name?.startsWith('Drape')){
   drag={id:e.pointerId,name:'Curtain',sx:e.clientX,sy:e.clientY,sign:name==='DrapeL'?1:-1,initial:closed}
   canvas.setPointerCapture(e.pointerId);tooltip.hidden=true;return
 }
 if(e.pointerType==='touch'&&(!name||name.startsWith('Print'))){
   drag={id:e.pointerId,name:'Scroll',sx:e.clientX,sy:e.clientY,action:name,start:scrollY,left:pan}
   canvas.setPointerCapture(e.pointerId);return
 }
 if(!name||name.startsWith('Print')){
  if(width>innerWidth&&!name&&innerWidth/innerHeight<1.425){drag={id:e.pointerId,name:'Pan',sx:e.clientX,start:pan};canvas.setPointerCapture(e.pointerId)}
  else if(name)action(name)
  return
 }
 const obj=stage.objects[name]
 const [px,py]=locate(e.clientX,e.clientY)
 ray.setFromCamera({x:2*px/width-1,y:1-2*py/height},camera)
 const plane=ray.intersectObject(obj,false)[0]?.point.y??(obj.userData.box.getCenter(v()).y+obj.position.y)
 const point=ground(e.clientX,e.clientY,plane)
 if(!point)return
 drag={id:e.pointerId,sx:e.clientX,sy:e.clientY,plane,move:physics.start(name,visiblePoint),name,point,moved:false}
 canvas.setPointerCapture(e.pointerId)
 canvas.style.cursor='grabbing';tooltip.hidden=true
}
canvas.onpointerdown=grab
screen.addEventListener('pointerdown',e=>{
 if(e.pointerType==='mouse'&&!e.target.closest('.enter')){swipe=null;grab(e)}
})
canvas.onlostpointercapture=e=>{if(drag)drop(e,true)}
canvas.onpointermove=e=>{
 if(!stage||(scrollPhase>.05&&!drag))return
 if(!drag){
   if(e.pointerType!=='mouse')return
   if(e.clientX<12||e.clientY<12){dawn.clear();tooltip.hidden=true;return}
   const n=at(e.clientX,e.clientY)
   dawn.hover(n,stage,width,height)
   canvas.style.cursor=n?n.startsWith('Print')?'pointer':'grab':focus?'ew-resize':'default'
   tooltip.hidden=!n||!label(n)
   if(!tooltip.hidden){
    tooltip.textContent=label(n)
    const [a,b]=locate(e.clientX,e.clientY)
    const gap=tooltip.offsetWidth/2+8
    tooltip.style.left=bounds(a,-world.offsetLeft+gap,innerWidth-world.offsetLeft-gap)+'px'
    tooltip.style.top=Math.max(51,b-12)+'px'
   }
   return
 }
 if(e.pointerId!==drag.id)return
 const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy
 if(drag.name==='Curtain'){
   if(Math.abs(dx)<6)return
   cancelAnimationFrame(curtainFrame);drag.moved=true
   closed=clamp(drag.initial+drag.sign*dx/(width*.27))
   stage.cloth.shut=closed;stage.cloth.breeze=.37*Math.sin(closed*6.28);redraw();return
 }
 if(drag.name==='Scroll'){
   if(Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>4&&innerWidth/innerHeight<1.425&&width>innerWidth){drag.name='Pan';drag.start=drag.left}
   else{scrollTo(0,Math.max(0,drag.start-dy*1.6));return}
 }
 if(drag.name==='Pan'){setPan(drag.start-dx);align();return}
 if(Math.hypot(dx,dy)<4&&!drag.moved)return
 drag.moved=true
 if(drag.name==='Chain'){
   world.style.setProperty('--pull',clamp(dy/(Math.min(width,innerWidth)*.052))*width*.024+'px')
   pull(.45*clamp(dy/(Math.min(width,innerWidth)*.052)))
 }
 else {
  place(drag,e.clientX,e.clientY)
  if(width>innerWidth){
   drag.x=e.clientX;drag.y=e.clientY
   if(!drag.frame)panDrag(drag)
  }
 }
}
function panDrag(d){
 if(d!==drag)return
 d.frame=0
 const direction=clamp((d.x-innerWidth+33)/33)-clamp((33-d.x)/33)
 if(!direction)return
 const prev=pan
 setPan(pan+direction*7)
 if(prev!==pan){
  place(d,d.x,d.y)
  d.frame=requestAnimationFrame(()=>panDrag(d))
 }
}
function drop(e,cancel=false){
 if(!drag||e.pointerId!==drag.id)return
 const d=drag;drag=null;world.style.setProperty('--pull','0px')
 canvas.style.cursor='grab'
 if(d.name==='Scroll'){
  if(!cancel&&d.sy-e.clientY>23)go(destination('about'))
  else if(!cancel&&d.action&&Math.abs(d.sy-e.clientY)<5)action(d.action)
  return
 }
 if(d.name==='Curtain'){
   const target=d.moved?closed>.5:!shut
   switchDrape(cancel?shut:target);return
 }
 if(d.name==='Pan')return
 if(d.name==='Chain'){
  if(!cancel&&(!d.moved||e.clientY-d.sy>Math.max(7,width*.012)))toggle()
  else pull(0)
 }else if(d.moved)place(d,e.clientX,e.clientY,true)
 else if(!cancel)action(d.name)
}
canvas.onpointerup=e=>drop(e)
canvas.onpointercancel=e=>drop(e,true)
canvas.onpointerleave=()=>{tooltip.hidden=true;dawn.clear()}

// A tap lifts a jacket into view. Pointer drags still move the physical volume.
const authors=['Frank Herbert','George Orwell','J.R.R. Tolkien','Carl Sagan','Mary Shelley','Stephen King','Andy Weir','Bram Stoker','Héctor García & Francesc Miralles']
const jackets=['#153e49','#932f21','#844614','#1a4445','#52422a','#201c2b','#a34524','#62162b','#215a58']
function inspectBook(i){
 const d=document.createElement('dialog')
 d.className='jacket'
 d.setAttribute('aria-label',books[i])
 d.style.setProperty('--cloth',jackets[i])
 d.innerHTML=`<button aria-label="Close book">×</button><strong>${books[i]}</strong>
 <svg viewBox="0 0 200 164" aria-hidden="true" fill="none" stroke="currentColor">
 ${Array.from({length:12},(_,n)=>'<ellipse cx="100" cy="82" rx="'+(69-n*1.3)+'" ry="'+(15+i*3)+'" transform="rotate('+(15*n+i*8)+' 100 82)"/>').join('')}
 <circle cx="100" cy="82" r="9" fill="currentColor"/></svg><span>${authors[i]}</span>`
 document.body.append(d)
 d.onclick=e=>{if(e.target===d||e.target.closest('button'))d.close()}
 d.onclose=()=>d.remove()
 d.showModal()
}
