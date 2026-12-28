import { softwareGL } from './gpu.js'
import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { reduced } from './start.js'

// Batch the screws, printed legends and casing by material. The cassette
// and each reel stay in their own coordinate system so they still move.
function batch(node) {
  const groups = new Map()
  for (const o of node.children) {
    if (!o.isMesh || o.children.length) continue
    if (!groups.has(o.material)) groups.set(o.material, [])
    groups.get(o.material).push(o)
  }
  for (const [material,parts] of groups) {
    if (parts.length === 1) continue
    const merged = mergeGeometries(parts.map(o=>{
      o.updateMatrix()
      const geo = o.geometry.clone()
      geo.deleteAttribute('uv')
      return geo.applyMatrix4(o.matrix)
    }))
    if (!merged) continue
    node.remove(...parts)
    node.add(new T.Mesh(merged,material))
  }
}
export function mountPlayer(el, playing, transport) {
  const view = el.querySelector('canvas')
  let render,scene,camera,body,reels,tape,frame, last=0, spin=0, hoverY=0,hoverX=0
  let manual=false
  let moving = false, active=false, drag=null, swapStart=-1, label=0
  let yaw=-.48, pitch=.35, desiredYaw=yaw, desiredPitch=pitch
  const colors=[0xfff2cb,0x9ee2ff,0xffc492,0xffd450,0xb1fbc9]
  function fallback(){
    view.hidden=true
    el.classList.remove('live')
    el.querySelector('.spinHint').hidden=true
    cancelAnimationFrame(frame)
  }
  function resize(){
    if (!render || !el.offsetWidth || path) return
    const size=Math.min(manual?630:1024,Math.floor(el.offsetWidth*Math.min(devicePixelRatio,1.8)))
    if(view.width!==size || view.height!==size)render.setSize(size,size,false)
  }
  function lighting(color,intensity,x,y,z) {
    const l=new T.DirectionalLight(color,intensity)
    l.position.set(x,y,z)
    scene.add(l)
  }
  // Temporarily extend the player's frustum across the shelf. The same
  // GLB cassette changes from shelf coordinates to its seating in the deck.
  const center=new T.Vector3(0,.354,.84)
  const step=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
  let path, fallbackTape
  function colorTape(){
    tape?.traverse(o=>{if(o.material?.name==='fff1ca')o.material.color.setHex(colors[label])})
  }
  function seat(){
    if(!tape)return
    tape.position.set(0,0,0)
    tape.rotation.set(0,0,0)
    tape.scale.setScalar(1)
    colorTape()
    swapStart=-1
    if(path){
      path=null
      view.classList.remove('travel')
      view.removeAttribute('style')
      camera.clearViewOffset()
      resize()
    }
  }
  function fly(time){
    const t=Math.max(0,(time-swapStart)/1340)
    if(t>=1||reduced.matches||!path){seat();return}
    if(t<.16){
      const out=step(t/.16)
      tape.position.z=out*1.23
      tape.scale.setScalar(1-out)
      return
    }
    colorTape()
    const ease=step((t-.16)/.63), rise=step((t-.16)/.2)
    const arc=Math.sin(Math.PI*ease)
    const settle=step((t-.79)/.21)
    const start=new T.Vector3(path.dx,path.dy,0)
    const drop=new T.Vector3(0,.354,.84+1.1*(1-settle)).applyQuaternion(body.quaternion).add(body.position)
    start.lerp(drop,ease)
    start.y+=arc*1.18
    start.z+=arc*.98
    const size=rise*(path.size+(1-path.size)*ease)
    const inv=body.quaternion.clone().invert()
    const q=new T.Quaternion().setFromEuler(new T.Euler(-.4*arc,-.92*(1-ease),path.tilt*(1-ease)+arc*.33))
    q.slerp(body.quaternion,step((t-.41)/.38))
    tape.quaternion.copy(inv).multiply(q)
    tape.scale.setScalar(size)
    tape.position.copy(start.sub(body.position).applyQuaternion(inv))
      .sub(center.clone().applyQuaternion(tape.quaternion).multiplyScalar(size))
  }
  function swap(n,source){
    if(path)seat()
    fallbackTape?.remove()
    label=n
    const a=el.getBoundingClientRect(),b=source.getBoundingClientRect()
    if(reduced.matches||a.bottom<0||a.top>innerHeight||!a.width){
      seat();wake();return 0
    }
    const dx=b.x+b.width/2-a.x-a.width/2,dy=b.y+b.height/2-a.y-a.height/2
    const edge=!!source.closest('.fan')
    if(!body||view.hidden){
      // Without WebGL keep the same transfer using a perspective cassette.
      const card=document.createElement('div')
      fallbackTape=card
      card.className='transfer'
      card.innerHTML='<i></i><i></i><b>SP–90 &nbsp; / &nbsp; S U J A Y</b>'
      el.append(card)
      card.style.setProperty('--label','#'+colors[n].toString(16))
      const motion=card.animate([
        {transform:'translate('+dx+'px,'+dy+'px) rotateY(-66deg) rotate(-82deg) scale(.12)',opacity:0},
        {offset:.24,transform:'translate('+dx+'px,'+(dy-a.height*.14)+'px) rotateY(-28deg) rotate(-41deg) scale(.62)',opacity:1},
        {offset:.70,transform:'translate(0,-24%) rotateY(-4deg) rotate(-2deg) scale(1.14)',opacity:1},
        {offset:.93,transform:'translate(-5%,-9%) rotateY(-23deg) rotate(-14deg)',opacity:1},
        {transform:'translate(-5%,-9%) rotateY(-23deg) rotate(-14deg)',opacity:0}
      ],{duration:1280,easing:'ease-in-out'})
      motion.onfinish=()=>card.remove()
      return 1140
    }
    const w=a.width, units=Math.tan(29*Math.PI/360)*2*12.2/w
    path={dx:dx*units,dy:.1-dy*units,size:Math.min(.56,(edge?b.height:b.width)*units/4),tilt:edge?1.58:.1}
    const left=Math.min(0,dx/w-.05),top=Math.min(0,dy/w-.42)
    const width=Math.max(1,dx/w+1.04)-left,height=Math.max(1,dy/w+.93)-top
    view.classList.add('travel')
    Object.assign(view.style,{left:left*100+'%',top:top*100+'%',width:width*100+'%',height:height*100+'%'})
    camera.setViewOffset(1,1,left,top,width,height)
    const res=Math.min(manual?405:1050,Math.round(w*Math.min(1.5,devicePixelRatio)))
    render.setSize(Math.round(width*res),Math.round(height*res),false)
    desiredYaw=-.48;desiredPitch=.35;drag=null;hoverX=hoverY=0
    yaw=((yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI
    swapStart=performance.now()
    wake()
    return 1220
  }
  function draw(time){
    if(!active || !body || view.hidden) return
    frame=requestAnimationFrame(draw)
    const dt=Math.min(.09,(time-last)*.001)
    if(!manual && dt<.038 && !drag && swapStart<0 && Math.abs(yaw-desiredYaw-hoverX)<.002 && Math.abs(pitch-desiredPitch-hoverY)<.002)return
    last=time
    const running=playing(), floating=!manual && !reduced.matches && !drag
    const k=manual?1:1-Math.exp(-dt*(drag?23:8))
    yaw+=(desiredYaw+hoverX-yaw)*k
    pitch+=(desiredPitch+hoverY-pitch)*k
    if(floating)spin+=dt
    body.rotation.set(pitch+(floating?.028*Math.sin(spin):0),yaw+(floating?.104*Math.sin(spin*.76):0),-.135,'ZXY')
    body.position.y=floating?.06*Math.sin(spin*1.7):0
    if(running&&!reduced.matches)reels.forEach(r=>r.rotation.z-=dt*1.56)
    if(swapStart>=0)fly(time)
    render.render(scene,camera)
    if (!moving){moving=true;el.classList.add('live')}
    if((manual && swapStart<0) || reduced.matches && Math.abs(desiredYaw-yaw)<.001 && Math.abs(desiredPitch-pitch)<.001 && swapStart<0)cancelAnimationFrame(frame)
  }
  function wake(){
    cancelAnimationFrame(frame)
    if(active)frame=requestAnimationFrame(draw)
  }
  async function init(){
    try{
      const ctx=view.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
      if(!ctx)return fallback()
      manual=softwareGL(ctx)
      render=new T.WebGLRenderer({canvas:view,context:ctx,alpha:true,antialias:true})
      resize()
      scene=new T.Scene()
      camera=new T.PerspectiveCamera(29,1,.1,65)
      camera.position.set(0,.1,12.2)
      scene.add(new T.HemisphereLight(0xfff3d9,0x917b79,1.35))
      lighting(0xffecd3,2.28,-5,7,6)
      lighting(0xffdbb3,2.45,1,5,-6)
      lighting(0xc4dcff,1.1,6,1,4)
      lighting(0xffdab6,.42,-3,-1,1)
      const gltf=await new GLTFLoader().loadAsync('/player.glb')
      body=gltf.scene
      reels=[]
      body.traverse(o=>{
        if(o.name.startsWith('Reel'))reels.push(o)
        if(o.name==='Cassette')tape=o
        if(o.material){
          const m=o.material
          if(m.metalness>.3)m.metalness=.32
          if(m.name==='10111c')m.color.setHex(0x212125)
          if(m.name==='d8945f') {
            m.color.setHex(0xdb9e72)
            m.onBeforeCompile=shader=>{
              shader.vertexShader='varying vec3 wood;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n wood=position;')
              shader.fragmentShader='varying vec3 wood;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
                float line=wood.y*190.+wood.z*135.+sin(wood.x*2.7+wood.z)*2.;
                diffuseColor.rgb *= .93+.041*sin(line)+.035*sin(line*2.13);`)
            }
          }
        }
      })
      if(!tape)throw Error('Tape missing')
      for (const group of [body,tape,...reels]) batch(group)
      scene.add(body)
      new ResizeObserver(()=>{if(el.offsetWidth){resize();wake()}}).observe(el)
      colorTape()
      wake()
    } catch {fallback()}
  }
  view.onwebglcontextlost=fallback
  view.onpointerdown=e=>{
    drag={x:e.clientX,y:e.clientY,from:desiredYaw,tilt:desiredPitch}
    hoverX=hoverY=0
    view.setPointerCapture(e.pointerId)
    wake()
  }
  view.onpointermove=e=>{
    const r=view.getBoundingClientRect()
    if(drag){
      desiredYaw=drag.from+(e.clientX-drag.x)*7/r.width
      desiredPitch=Math.max(-1.45,Math.min(1.45,drag.tilt+(e.clientY-drag.y)*4/r.width))
      if(manual || reduced.matches)wake()
    } else if(!manual && !reduced.matches){
      hoverX=((e.clientX-r.left)/r.width-.5)*.47
      hoverY=((e.clientY-r.top)/r.height-.5)*.32
    }
  }
  view.onpointerup=e=>{
    if(drag&&body&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6){
      const r=view.getBoundingClientRect()
      const ray=new T.Raycaster()
      ray.setFromCamera(new T.Vector2((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height),camera)
      const hit=ray.intersectObject(body,true)[0]
      if(hit){
        const p=body.worldToLocal(hit.point.clone())
        if(p.y>1.88)transport(p.x<-.37?'play':p.x<.32?'prev':p.x<1?'play':'next')
        else if(p.z>.92)transport('play')
      }
    }
    drag=null
  }
  view.onpointercancel=()=>drag=null
  view.onpointerleave=()=>{hoverX=hoverY=0}
  el.querySelector('.spinHint').onclick=()=>{desiredPitch=.34;desiredYaw=Math.round((desiredYaw+.48)/(2*Math.PI))*2*Math.PI-.48;wake()}
  view.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){desiredYaw+=e.key==='ArrowLeft'?-.4:.4;wake();e.preventDefault()}
  }
  el.onclick=e=>{if(e.target===el&&!el.classList.contains('live'))transport('play')}
  let loaded=false
  return {
    start(){active=true;if(!loaded){loaded=true;init()}resize();wake()},
    stop(){active=false;seat();cancelAnimationFrame(frame)},
    swap
  }
}
