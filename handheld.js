import { softwareGL } from './gpu.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { $,all,reduced } from './start.js'

// The console is built in units of 1/100 screen width. Its center is the real
// canvas, so both games stay sharp and keep their own pointer controls.
export function handheld({start,pause,keys,moveTo,paintAt}){
  const hardware=$('.console')
  hardware.insertAdjacentHTML('beforeend',`
    <div class="joy port"><span>−</span>
      <button class="joystick" title="Move" aria-label="Move left and right"></button>
      <div class="cross">
        <button aria-label="Move up" data-move="ArrowUp">▲</button>
        <button aria-label="Move left" data-move="ArrowLeft">◀</button>
        <button aria-label="Move right" data-move="ArrowRight">▶</button>
        <button aria-label="Move down" data-move="ArrowDown">▼</button>
      </div>
      <i class="grille"></i>
    </div>
    <div class="joy starboard"><span>+</span>
      <div class="diamond">
        <button aria-label="X • Pixel Studio" title="Pixel Studio">X</button>
        <button aria-label="Y • Star Catch" title="Star Catch">Y</button>
        <button aria-label="A • Play or draw" title="Play / draw">A</button>
        <button aria-label="B • Pause or undo" title="Pause / undo">B</button>
      </div>
      <button class="joystick" title="Switch modes" aria-label="Switch modes"></button>
      <i class="grille"></i>
    </div>
    <strong class="engraving">SP • POCKET</strong>
  `)
  const studio=()=>!$('.studio').hidden
  const change=i=>all('.modes button')[i].click()
  const [x,y,a,b]=all('.diamond button')
  x.onclick=()=>change(1)
  y.onclick=()=>change(0)
  a.onclick=()=>{if(studio())paintAt('Space');else if(!start.parentNode.hidden) start.click()}
  b.onclick=()=>{if(studio())$('#undo').click();else if(!pause.hidden)pause.click()}
  $('.starboard .joystick').onclick=()=>change(studio()?0:1)
  const stick=$('.port .joystick')
  function steer(e){
    const bounds=stick.getBoundingClientRect()
    const x=Math.max(-1,Math.min(1,(e.clientX-bounds.left)*2/bounds.width-1))
    stick.style.setProperty('--stick',x*15+'%')
    if (!studio())moveTo(160+x*140)
  }
  stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);steer(e)}
  stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))steer(e)}
  stick.onlostpointercapture=()=>stick.style.removeProperty('--stick')
  stick.onclick=()=>{if(studio())paintAt('Space');else if(!start.parentNode.hidden)start.click()}
  for(const btn of all('.cross button')){
    const key=btn.dataset.move
    btn.onpointerdown=e=>{
      btn.setPointerCapture(e.pointerId)
      if(!studio()){
        if(key==='ArrowUp' && !start.parentNode.hidden)start.click()
        if(key==='ArrowDown' && !pause.hidden)pause.click()
        keys.add(key)
      }
    }
    btn.onlostpointercapture=()=>keys.delete(key)
    btn.onclick=e=>{
      if(studio())paintAt(key)
      else if(!e.detail){
        if(key==='ArrowUp')a.click()
        else if(key==='ArrowDown')b.click()
        else {keys.add(key);setTimeout(()=>keys.delete(key),140)}
      }
    }
  }

  // Shaded plastic shells with round outside corners and flat cartridge rails.
  // Render once at high resolution, then composite on the same 3D plane as the game.
  try{
    const canvas=document.createElement('canvas')
    const context=canvas.getContext('webgl2',{antialias:true,alpha:true,preserveDrawingBuffer:true})
    if(!context||softwareGL(context))return
    const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
    renderer.setSize(360,1110,false)
    const scene=new T.Scene(),camera=new T.OrthographicCamera(-16,16,49.333,-49.333,.1,1000)
    camera.position.set(0,0,123)
    const shell=new T.MeshStandardMaterial({color:0x548d8a,roughness:.38})
    const rail=new T.MeshStandardMaterial({color:0x151621,roughness:.62})
    const housing=new T.Mesh(new RoundedBoxGeometry(35,96,11,8,5.5),shell)
    housing.position.set(6,.5,0)
    scene.add(housing)
    const shoulder=new T.Mesh(new RoundedBoxGeometry(19,12,6,6,3),rail)
    shoulder.position.set(1,43,-4)
    scene.add(shoulder)
    scene.add(new T.HemisphereLight(0xfff3ed,0xa8b6de,1.48))
    for (const [x,y,z,p] of [[-3,7,5,1.8],[1,5,-2,2.3],[-5,-7,-1,1.3]]){
      const lamp=new T.DirectionalLight(0xfff1dc,p)
      lamp.position.set(x,y,z);scene.add(lamp)
    }
    for (const side of ['.port','.starboard']){
      if(side==='.starboard')shell.color.setHex(0xfc8933)
      renderer.render(scene,camera)
      const decal=document.createElement('canvas')
      decal.width=270;decal.height=1110
      const ctx=decal.getContext('2d')
      if(side==='.starboard'){ctx.translate(270,0);ctx.scale(-1,1)}
      ctx.drawImage(canvas,0,0,360,1110,-50,0,360,1110)
      $(side).prepend(decal)
    }
    renderer.dispose()
    renderer.forceContextLoss()
  } catch { /* The CSS housing remains available on browsers without WebGL. */ }
}
