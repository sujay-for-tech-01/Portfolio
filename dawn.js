// The overlay shares the desk camera's frame so the sky, steam and LEDs
// stay registered with the scene during a pan or a change of aspect ratio.
import { $,reduced } from './start.js'
import {project,v} from './room.js'
import atlas from './solstice.json'

export function morning(world,redraw){
 const sky=document.createElement('div')
 sky.className='air'
 sky.ariaHidden='true'
 const motes=Array.from({length:35},(_,i)=>'<i style="left:'+(32+i*47%63)+'%;top:'+(6+i*17%88)+'%;animation-delay:-'+(i*3.11%11)+'s;animation-duration:'+(6+i%8)+'s"></i>').join('')
 sky.innerHTML='<div class="birds"><div><b></b><b></b><b></b></div></div><div class="beam"></div>'+motes
 const led=document.createElement('div')
 led.className='pipFace';led.ariaHidden='true'
 led.innerHTML='<b></b><em></em><b></b>'
 const steam=document.createElement('div')
 steam.className='brew'
 steam.innerHTML='<i></i><i></i><i></i>'
 const highlight=document.createElement('div')
 highlight.className='focusProp';highlight.hidden=true
 world.append(sky,led,steam,highlight)
 const title=$('.boot h1')
 title.ariaLabel=title.textContent
 title.innerHTML=Array.from(title.textContent,(c,i)=>'<span style="--i:'+i+'">'+c+'</span>').join('')
 let prev
 // Animate only the draw pass. Picking and collision tests always see the
 // original world transform, even on the frame that starts a drag.
 const lift=new Map()
 let previous=0
 function paint(scene,shadows){
  const now=performance.now()
  const delta=Math.min(45,now-previous)/190
  previous=now
  const restore=[]
  let active=false
  for(const [id,amount] of lift){
   const mesh=scene.objects[id]
   const rise=prev===id
   const f=Math.min(1,Math.max(0,amount+(rise?delta:-delta)))
   if(!f){lift.delete(id);continue}
   lift.set(id,f)
   active||=f<1
   const t=f*(2-f)
   const pos=mesh.position.clone()

   mesh.position.y+=.045*t
   restore.push(()=>{mesh.scale.setScalar(1);mesh.position.copy(pos);mesh.updateMatrixWorld()})
  }
  try{scene.render(shadows)}finally{for(const fn of restore)fn()}
  if(active)redraw()
 }

 const enabled=new Set(['Taxi','Racer','Hand','Board','Keys','Brushes','Mouse','C90','Sketch','Camera','Coffee','Tapes','Succulent',...Array.from({length:9},(_,i)=>'Book'+i)])
 function hover(n,stage,w,h){
  if(prev===n)return
  if(lift.size)redraw()
  prev=n
  highlight.hidden=true
  led.classList.toggle('smiles',n==='Pip')
  if(!n||!stage||reduced.matches)return
  if(enabled.has(n)&&!stage.low){
   if(!lift.size)previous=performance.now()-16
   lift.set(n,lift.get(n)||0)
   redraw()
  }
  const obj=stage.objects[n]
  if(!obj||!atlas[n]||n==='Mat'||n==='Station')return
  const {w:W,h:H,left,top,x,y}=atlas[n]
  const span=Math.min(w,h*1.81),s=span/2560
  const mid=obj.userData.box.getCenter(v())
  const [ax,ay]=project(mid,w,h),[bx,by]=project(mid.clone().add(obj.position),w,h)
  Object.assign(highlight.style,{left:w/2+(left-1280)*s+bx-ax+'px',top:h/2+(top-1008)*s+by-ay+'px',width:W*s+'px',height:H*s+'px'})
  highlight.hidden=false
  highlight.animate([{opacity:0,scale:'.96'},{opacity:1,scale:'1.07',offset:.74},{opacity:1,scale:'1.05'}],{duration:295,fill:'forwards'})
 }
 function fit(stage,w,h,closed,scroll,quad){
  const span=Math.min(w,h*1.81)
  sky.style.width=span+'px'
  sky.style.opacity=(1-closed)*Math.max(0,1-scroll*4)
  led.hidden=steam.hidden=scroll>.07
  if(scroll>.07)return
  const head=v(1.658,7.453,-.823).add(stage?.objects.Pip.position||v())
  const pt=(x,y)=>project(head.clone().add(v(.99762*x-.0257,y,.06895*x+.374)),w,h)
  led.style.transform=quad([pt(-.417,.227),pt(.417,.227),pt(.417,-.227),pt(-.417,-.227)],144,77)
  const mug=stage?.objects.Coffee
  const [x,y]=mug?project(mug.userData.box.getCenter(v()).setY(mug.userData.box.max.y).add(mug.position),w,h):[w/2+.218*span,h/2+.13*span]
  Object.assign(steam.style,{width:span*.048+'px',left:x+'px',top:y+'px'})
 }
 return {fit,hover,paint,clear:()=>{hover(null);lift.clear()}}
}
