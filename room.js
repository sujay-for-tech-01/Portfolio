import atlas from "./solstice.json"
import * as T from 'three'
import {vertexShader,fragmentShader} from './lighting.js'
import {softwareGL} from './gpu.js'
export const v=(...a)=>new T.Vector3(...a)
export const tube=v(0,4.236,.572)
export const eye=v(10,11,26)
export const aim=v(.05,3.30,.27)
export const front=[[-2.364,1.668],[2.364,1.668],[2.364,-1.095],[-2.364,-1.095]].map(([x,y])=>v(x,4.02+.56*Math.sin(.08)+y*Math.cos(.08),-.016+.56*Math.cos(.08)-y*Math.sin(.08)))
export const camera=new T.PerspectiveCamera(25,1,.08,110)
export const project=(p,w,h)=>{const n=p.clone().project(camera);return [(1+n.x)*w/2,(1-n.y)*h/2]}
export function pose(t,width,height,shift=0,offset=v()){
 const ratio=width/height
 const span=Math.max(18.6/1.81,18.6/ratio)
 const unit=eye.distanceTo(aim)
 camera.aspect=ratio
 camera.fov=Math.atan(span*.5/unit)*360/Math.PI
 const target=aim.clone().lerp(tube.clone().add(offset),t)
 const end=tube.clone().add(offset).add(v(0,.0799,.9968).multiplyScalar(2.364*unit/span*Math.min(1,1.55/ratio)))
 const pos=eye.clone().lerp(end,t)
 pos.x+=shift*(1-t)
 target.x+=shift*(1-t)
 camera.position.copy(pos)
 camera.lookAt(target);camera.updateProjectionMatrix();camera.updateMatrixWorld()
}
async function assemble(){
 const reply=await fetch('/room.bin')
 if(!reply.ok)throw new Error('Scene not available')
 const data=await new Response(reply.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const bytes=new DataView(data)
 const size=bytes.getUint32(0,true)
 const header=JSON.parse(new TextDecoder().decode(new Uint8Array(data,4,size)))
 const result={}
 let i=4+size
 for(const [name,n,count] of header){
  const geo=new T.BufferGeometry()
  const xyz=new Float32Array(n*3),norm=new Int8Array(n*3),col=new Uint8Array(n*4),finish=new Float32Array(n*3),uv=new Uint16Array(n*2)
  for(let j=0;j<n;j++,i+=20){
    for(let a=0;a<3;a++){
      xyz[j*3+a]=bytes.getInt16(i+a*2,true)/1000
      norm[j*3+a]=bytes.getInt8(i+6+a)
      col[j*4+a]=bytes.getUint8(i+9+a)
      finish[j*3+a]=bytes.getUint8(i+12+a)/(a===2?1:255)
    }
    uv[j*2]=bytes.getUint16(i+15,true)
    uv[j*2+1]=bytes.getUint16(i+17,true)
    col[j*4+3]=bytes.getUint8(i+19)
  }
  geo.setAttribute('position',new T.BufferAttribute(xyz,3))
  geo.setAttribute('normal',new T.BufferAttribute(norm,3,true))
  geo.setAttribute('pigment',new T.BufferAttribute(col,4,true))
  geo.setAttribute('finish',new T.BufferAttribute(finish,3))
  geo.setAttribute('uv',new T.BufferAttribute(uv,2,true))
  geo.setIndex(new T.BufferAttribute(new Uint32Array(data.slice(i,i+count*4)),1))
  i+=count*4
  geo.computeBoundingBox()
  result[name]=geo
 }
 return result
}
export async function room(el){
 const ctx=el.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'})
 const low=(!ctx||softwareGL(ctx))&&el.closest('.world')
 if(low){
  const geos=await assemble(),objects={}
  const pickMaterial=new T.MeshBasicMaterial({side:T.DoubleSide})
  for(const [name,geometry] of Object.entries(geos)){
   const mesh=objects[name]=new T.Mesh(geometry,pickMaterial)
   mesh.name=name;mesh.userData.box=geometry.boundingBox.clone()
  }
  return layers(el,objects,Object.values(objects).filter(o=>!['Room','Sky','Leaves'].includes(o.name)))
 }
 const renderer=new T.WebGLRenderer({canvas:el,antialias:true,context:ctx,alpha:false})
 const scene=new T.Scene()
 const [geos,art]=await Promise.all([assemble(),new T.TextureLoader().loadAsync('/prints.webp')])
 art.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
 function map(size,pos,width){
  const cam=new T.OrthographicCamera(-width,width,width,-width,.1,49)
  cam.position.copy(pos);cam.lookAt(0,2.2,0);cam.updateMatrixWorld()
  const rt=new T.WebGLRenderTarget(size,size,{depthTexture:new T.DepthTexture(size,size)})
  return {cam,rt,vp:new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)}
 }
 const sun=map(2048,v(12.06,16.06,-17.3),12)
 const top=map(1536,v(1.4,23,1.3),11)
 const contactBoxes=Array.from({length:24},()=>new T.Vector4(40,40,1,1))
 const uniforms={daylight:{value:1},contactBoxes:{value:contactBoxes},sunMap:{value:sun.rt.depthTexture},topMap:{value:top.rt.depthTexture},sunVP:{value:sun.vp},topVP:{value:top.vp},lamp:{value:0},bulb:{value:v(6.58,3.48,.718)},art:{value:art}}
 const depth=new T.MeshBasicMaterial({side:T.DoubleSide})
 const material=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,side:T.DoubleSide})
 const objects={}
 for(const [id,geo] of Object.entries(geos)){
  const mesh=objects[id]=new T.Mesh(geo,material)
  mesh.name=id
  mesh.userData.box=geo.boundingBox.clone()
  scene.add(mesh)
 }
 const groups=Object.values(objects).filter(m=>!['Room','Sky','Leaves'].includes(m.name))
 const bulb=uniforms.bulb.value.clone()
 let width,height
 const resize=(w,h)=>{
  width=w;height=h
  const scale=Math.min(Math.max(devicePixelRatio,1),2,Math.sqrt(8294400/w/h))
  renderer.setSize(Math.round(w*scale),Math.round(h*scale),false)
 }
 const cloth=makeCurtain(objects)
 function render(shadows){
   uniforms.daylight.value=1-cloth.shut
   cloth.update()
   if(shadows){
    let idx=0
    for(const obj of groups){
     const box=obj.userData.box,size=box.getSize(v()),center=box.getCenter(v()).add(obj.position)
     if(obj.name==='Lamp'){size.set(1.64,0,1.64);center.set(6.62,0,.49).add(obj.position)}
     if(obj.name==='Coffee'){size.set(.78,0,.92);center.set(4.269,0,.411).add(obj.position)}
     if(box.min.y+obj.position.y>.17||obj.name==='Chain'||idx>=24)continue
     contactBoxes[idx++].set(center.x,center.z,size.x/2,size.z/2)
    }
    while(idx<24)contactBoxes[idx++].set(40,40,1,1)
    objects.Sky.visible=objects.DrapeL.visible=objects.DrapeR.visible=false
    scene.overrideMaterial=depth
    for(const m of [sun,top]){
     renderer.setRenderTarget(m.rt)
     renderer.render(scene,m.cam)
    }
    scene.overrideMaterial=null
    renderer.setRenderTarget(null)
    objects.Sky.visible=objects.DrapeL.visible=objects.DrapeR.visible=true
   }
   uniforms.bulb.value.copy(bulb).add(objects.Lamp.position)
   renderer.render(scene,camera)
 }
 const ray=new T.Raycaster()
 const hits=(x,y)=>{
   ray.setFromCamera({x:2*x/width-1,y:1-2*y/height},camera)
   return ray.intersectObjects(groups,false)[0]?.object
 }
 return {render,resize,objects,low,hits,cloth,light:uniforms.lamp}
}
// Keep the two rails fixed and compress the actual pleated geometry.
// Each row lags the one above it as the cloth is drawn.
function makeCurtain(objects) {
 const panels=[objects.DrapeL,objects.DrapeR].map((mesh,i)=>{
   const attr=mesh.geometry.attributes.position
   const origin=attr.array.slice(),pin=i?10.64:-7.33
   return (closed,breeze)=>{
     for(let j=0;j<origin.length;j+=3){
       const h=Math.max(0,1-(origin[j+1]-4)/8)
       const wave=breeze*h*h*Math.sin(5*h+closed*10+i)
       attr.array[j]=pin+(origin[j]-pin)*((i?.329:.225)+(i?.671:.775)*closed+wave*.041)
       attr.array[j+1]=origin[j+1]+.065*wave
       attr.array[j+2]=origin[j+2]+.23*wave
     }
     attr.needsUpdate=true
     mesh.geometry.computeBoundingBox();mesh.geometry.computeBoundingSphere()
   }
 })
 let last=-1,wind=0
 const cloth={shut:0,breeze:0,update(){
   if(last===cloth.shut&&wind===cloth.breeze)return
   last=cloth.shut;wind=cloth.breeze
   panels.forEach(fn=>fn(last,wind))
 }}
 cloth.update()
 return cloth
}
// With no hardware acceleration, composite pre-lit groups rendered by the same
// shaders. Motion and picking still use the meshes, camera and world bounds.
async function layers(el,objects,groups){
 const canvas=document.createElement('canvas')
 canvas.className='surfaces'
 el.before(canvas)
 const c=canvas.getContext('2d',{alpha:false})
 const assets=['/sun-walls.webp','/moon-walls.webp','/lamplit-walls.webp','/bright-walls.webp','/sun-items.webp','/moon-items.webp','/lamplit-items.webp','/bright-items.webp','/moon-linen.webp','/lamplit-linen.webp']
 const images=await Promise.all(assets.map(async url=>{const img=new Image();img.src=url;await img.decode();return img}))
 const light={value:0},ray=new T.Raycaster(),cloth=makeCurtain(objects)
 let width,height,span
 const W=2560,H=2016
 const resize=(w,h)=>{
   width=w;height=h;span=Math.min(w,h*1.81)
   const s=Math.min(devicePixelRatio,2,Math.sqrt(6200000/w/h))
   canvas.width=Math.round(w*s);canvas.height=Math.round(h*s)
 }
 const rows=Object.entries(atlas).map(([id,rect])=>{
  const mesh=objects[id],center=mesh.userData.box.getCenter(v())
  return {id,rect,mesh,center}
 })
 const shadow=c.createRadialGradient(0,0,0,0,0,1)
 shadow.addColorStop(0,'#190906c9');shadow.addColorStop(.59,'#190a078c');shadow.addColorStop(1,'#190c0900')
 const xy=p=>{const [x,y]=project(p,width,height);return [W/2+(x-width/2)*W/span,H/2+(y-height/2)*W/span]}
 function render(){
  cloth.update()
  const s=canvas.width/width*span/W
  c.setTransform(s,0,0,s,canvas.width/2-s*W/2,canvas.height/2-s*H/2)
  const t=cloth.shut,l=light.value
  const weights=[(1-t)*(1-l),t*(1-l),t*l,(1-t)*l]
  function blend(i,...coords){
    let opacity=0
    for(let j=0;j<4;j++){
     const mix=weights[j]
     if(mix<.001)continue
     opacity+=mix;c.globalAlpha=mix/opacity;c.drawImage(images[i+j],...coords)
    }
    c.globalAlpha=1
  }
  const bh=1.4*W*1840/2604
  blend(0,-W*.2,H/2-bh/2,W*1.4,bh)
  // Ruched linen panels, deformed separately at each height.
  c.save();c.filter='brightness('+(1.0+(1-t)*.48)+')'
  const edge=x=>{
    const a=xy(v(x,4,-3.52)),b=xy(v(x,15,-3.52))
    return y=>a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1])
  }
  const left=edge(-7.33),right=edge(10.64),seam=edge(1.67)
  const step=cloth.breeze?30:1100
  for(let j=0;j<1080;j+=step){
    const y=H/2+(j-1024)*W/2048,h=Math.min(1080-j,step)*W/2048
    const flutter=0+.028*cloth.breeze*Math.sin(j*.007+10*t)
    for(const pin of [left,right]){
     const k=1-(pin===right?.671:.775)*(1-t)+flutter
     c.save()
     const slope=(pin(y+h)-pin(y))*(1-k)/h
     c.transform(k,0,slope,1,pin(y)*(1-k)-slope*y,0)
     c.beginPath()
     c.moveTo(seam(y),y);c.lineTo(seam(y+h),y+h+1)
     const side=pin===left?-W*.2:W*1.2
     c.lineTo(side,y+h+1);c.lineTo(side,y);c.closePath();c.clip()
     for(let mode=0;mode<2;mode++){
       if(!mode&&l===1||mode&&!l)continue
       c.globalAlpha=mode?l:1
       c.drawImage(images[8+mode],0,j,2868,step,-W*.2001953125,y,W*2868/2048,step*W/2048+.7)
     }
     c.restore()
    }
  }
  c.restore()
  const places=[],deviceShadows=[]
  for(const {id,rect,mesh,center} of rows){
    mesh.updateMatrixWorld()
    const cur=center.clone().applyMatrix4(mesh.matrixWorld)
    const {x,y,w,h,left,top}=rect
    const ratio=eye.distanceTo(center)/eye.distanceTo(cur)
    const [cx,cy]=xy(center),[px,py]=xy(cur)
    const dx=px+(left-cx)*ratio,dy=py+(top-cy)*ratio*mesh.scale.y
    const rw=w*ratio,rh=h*ratio*mesh.scale.y
    let layer=cur.clone().applyMatrix4(camera.matrixWorldInverse).z
    if(id==='Mat')layer=-100
    if(id==='Chain'||cur.y>6.31)layer=0
    if(id==='Station')layer=-28.35+mesh.position.z
    if(id.startsWith('Volume'))layer=-34+Number(id.slice(-1))*.1+mesh.position.z
    if(id==='Clock')layer=-26+mesh.position.z
    places.push({layer,id,coords:[x,y,w,h,dx,dy,rw,rh]})
    if(id==='Keys'||id==='Mouse'){
      deviceShadows.push([dx+rw*.485,dy+rh*.74,rw,rh])
    }else if(cur.y-center.y+mesh.userData.box.min.y<.5&&id!=='Mat'){
     c.save()
     c.translate(dx+rw*.46,dy+rh*.927)
     c.rotate(.11);c.scale(.65*rw,Math.max(13,rw*.132))
     c.fillStyle=shadow;c.fillRect(-1,-1,2,2);c.restore()
    }
  }
  places.sort((a,b)=>a.layer-b.layer)
  for(const p of places){
   blend(4,...p.coords)
   if(p.id==='Mat')for(const [x,y,w,h] of deviceShadows){
    c.save();c.translate(x,y);c.rotate(.124);c.scale(w*.6,h*.39)
    c.fillStyle=shadow;c.fillRect(-1,-1,2,2);c.restore()
   }
  }
 }
 function hits(x,y){
   ray.setFromCamera({x:2*x/width-1,y:1-2*y/height},camera)
   return ray.intersectObjects(groups,false)[0]?.object
 }
 return {render,hits,objects,low:true,light,resize,cloth,itemImage:()=>images[4+(cloth.shut>.5?1:0)+(light.value>.5?(cloth.shut>.5?1:3):0)]}
}
