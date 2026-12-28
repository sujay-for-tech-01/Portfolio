// World coordinates (X across the desk, Y up, Z toward the visitor).
// A shelf or stack carries its contents. Movements are swept against the
// entire path, so even a single large touch event cannot tunnel through a book.
import {Box3,Vector3} from 'three'
const vec=(...a)=>new Vector3(...a)
const box=(...a)=>new Box3(vec(...a.slice(0,3)),vec(...a.slice(3)))
const contents={Station:['Racer','Hand','Pip'],Lamp:['Chain'],Tapes:['Clock'],Mat:['Keys','Mouse'],
 Volume0:['Volume1','Volume2','Succulent'],Volume1:['Volume2','Succulent'],Volume2:['Succulent']}
const fixture=/^(Room|Print|Drape|Leaves|Sky)/
const supports={Clock:'Tapes',Succulent:'Volume2',Volume2:'Volume1',Volume1:'Volume0',Hand:'Station',Pip:'Station',Racer:'Station'}
function parts(obj){
 const b=obj.userData.box
 // Only the base is as wide as the shade near desk level.
 if(obj.name==='Lamp')return [
   box(5.64,0,-.51,7.60,.735,1.49),box(6.27,.735,-.44,6.98,3.62,.84),box(5.04,3.27,-.47,8.24,4.43,1.68)]
 if(obj.name==='Station')return [
   box(-3.26,0,-3.19,3.26,1.85,1.372),box(-3.21,1.85,-3.19,3.22,6.4,.71),
   box(3.21,2.81,-2,3.51,4.12,-.68),box(-3.53,5.45,.23,3.07,6.87,.85)]
 if(obj.name==='Succulent')return [box(-9.81,1.26,-2.84,-8.04,2.56,-1.08),box(-10.62,2,-3.97,-7.32,5.4,.05)]
 if(obj.name==='Brushes')return [box(-10.9,0,-.12,-9.74,1.76,1.04),box(-10.67,1.75,.135,-10.09,3.27,.62)]
 if(obj.name==='Chain')return [box(5.707,.746,.815,5.96,3.26,1.08)]
 // Reserve the entire thickness of the mat under devices, including
 // while crossing its edge. Their actual render height follows the mat.
 if(obj.name==='Keys'||obj.name==='Mouse'){
  const area=b.clone()
  area.min.y=.005
  return [area]
 }
 return [b.clone()]
}
function clash(a,b,t=0){
 return ['x','y','z'].every(k=>a.min[k]<b.max[k]+t&&b.min[k]<a.max[k]+t)
}
export function colliders(objects){
 const solids=Object.values(objects).filter(o=>!fixture.test(o.name)).map(o=>({o,cells:parts(o)}))
 const device=n=>n==='Mouse'||n==='Keys'
 const matPair=(a,b)=>a==='Mat'&&device(b)||b==='Mat'&&device(a)
 function onMat(o){
  const m=objects.Mat
  return ['x','z'].every(k=>{
   const b=o.userData.box,a=m.userData.box
   return b.min[k]+o.position[k]<a.max[k]+m.position[k] && a.min[k]+m.position[k]<b.max[k]+o.position[k]
  })
 }
 function start(name,visible=()=>true){
  const ids=[name,...(contents[name]||[]).filter(n=>!device(n)||onMat(objects[n]))]
  const body=solids.filter(({o})=>ids.includes(o.name))
  const rest=solids.filter(({o})=>!ids.includes(o.name))
  const base=objects[name],support=objects[supports[name]]
  let xmin=-10.99,xmax=9.47,zmin=-4.02,zmax=9.54
  if(support){
   const b=support.userData.box.clone().translate(support.position)
   const top=support.name==='Station'
   xmin=top?support.position.x-3.04:b.min.x-.13
   xmax=top?support.position.x+3.04:b.max.x+.13
   zmin=top?support.position.z-2.99:b.min.z-.14
   zmax=top?support.position.z+.19:b.max.z+.14
  }
  const obstacles=[]
  for(const {o,cells} of rest){
   if(o===support&&support.name!=='Station'||matPair(o.name,name))continue
   for(const c of cells)obstacles.push(c.clone().translate(o.position))
  }
  const moving=body.flatMap(({o,cells})=>cells.map(c=>c.clone().translate(o.position)))
  const guide=(name==='Succulent'?parts(base)[0]:base.userData.box).clone().translate(base.position)
  const center=base.userData.box.getCenter(vec())
  const test=center.clone()
  const allowed=visible(center.clone().add(base.position))
  const limit={x:[Math.min(0,xmin-guide.min.x),Math.max(0,xmax-guide.max.x)],z:[Math.min(0,zmin-guide.min.z),Math.max(0,zmax-guide.max.z)]}
  const origin=base.position.clone()
  function move(delta){
   const desired=origin.clone().add(delta).sub(base.position)
   // Clamp before subdividing, even for out-of-window pointers.
   for(const axis of ['x','z']){
    const done=base.position[axis]-origin[axis]
    desired[axis]=Math.max(limit[axis][0]-done,Math.min(limit[axis][1]-done,desired[axis]))
   }
   const steps=Math.max(1,Math.ceil(Math.min(30,Math.max(Math.abs(desired.x),Math.abs(desired.z)))/.046))
   const offset=vec()
   for(let i=0;i<steps;i++){
    for(const axis of ['x','z']){
     const [lo,hi]=limit[axis],done=base.position[axis]-origin[axis]
     let d=Math.max(lo-done,Math.min(hi-done,desired[axis]/steps))
     if(Math.abs(d)<.000001)continue
     const other=axis==='x'?'z':'x'
     for(const a of moving)for(const b of obstacles){
      if(a.min.y>=b.max.y-.0001||b.min.y>=a.max.y-.0001||
        a.min[other]>=b.max[other]+.005||b.min[other]>=a.max[other]+.005)continue
      if(d>0&&a.max[axis]<=b.min[axis])d=Math.min(d,Math.max(0,b.min[axis]-a.max[axis]-.009))
      if(d<0&&a.min[axis]>=b.max[axis])d=Math.max(d,Math.min(0,b.max[axis]-a.min[axis]+.009))
     }
     offset.set(0,0,0);offset[axis]=d
     if(allowed&&!visible(test.copy(center).add(base.position).add(offset)))continue
     for(const a of moving)a.translate(offset)
     for(const {o} of body){o.position.add(offset)}
    }
   }
   for(const o of [objects.Mouse,objects.Keys]){
    o.position.y=onMat(o)?0:-.062
    o.updateMatrixWorld()
   }
   for(const {o} of body)o.updateMatrixWorld()
   return base.position.distanceToSquared(origin)>.000001
  }
  return move
 }
 function overlaps(){
  const result=[]
  for(let i=0;i<solids.length;i++)for(let j=i+1;j<solids.length;j++){
   const a=solids[i],b=solids[j]

   if(matPair(a.o.name,b.o.name))continue
   if(a.cells.some(c=>b.cells.some(d=>clash(c.clone().translate(a.o.position),d.clone().translate(b.o.position),-.0001))))result.push([a.o.name,b.o.name])
  }
  return result
 }
 return {start,overlaps}
}
