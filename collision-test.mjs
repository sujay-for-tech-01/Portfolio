import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {Vector3,Box3,Mesh} from 'three'
import {colliders} from './solid.js'
import assert from 'node:assert/strict'
const bin=gunzipSync(readFileSync('public/room.bin'))
let i=4+bin.readUInt32LE(0)
const obj={}
for(const [name,num,m] of JSON.parse(bin.slice(4,i).toString())){
 const o=obj[name]=new Mesh();o.name=name
 const b=o.userData.box=new Box3()
 for(let j=0;j<num;j++,i+=20)b.expandByPoint(new Vector3(...[0,2,4].map(k=>bin.readInt16LE(i+k)/1000)))
 i+=4*m
}
const sim=colliders(obj)
assert.deepEqual(sim.overlaps(),[])
function reset(){ for(const o of Object.values(obj))o.position.set(0,0,0) }
sim.start('Keys')(new Vector3(0,0,3.7))
assert(obj.Keys.position.z>3.6)
assert(obj.Keys.position.y<0)
assert.deepEqual(sim.overlaps(),[])
const detached=obj.Keys.position.clone()
sim.start('Mat')(new Vector3(0,0,1))
assert(obj.Keys.position.equals(detached))
reset()
sim.start('Mouse')(new Vector3(-10,0,0))
assert(obj.Mouse.position.x>-.235)
assert.deepEqual(sim.overlaps(),[])
reset()
sim.start('Station')(new Vector3(-1,0,0))
assert(obj.Station.position.equals(obj.Racer.position))
assert(obj.Station.position.equals(obj.Pip.position))
assert.deepEqual(sim.overlaps(),[])
reset()
let seed=23
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const items=Object.keys(obj).filter(t=>!/^(Print|Room|Sky|Leaves|Drape|Chain)/.test(t))
for(let j=0;j<1500;j++){
 const name=items[Math.floor(rand()*items.length)]
 const move=sim.start(name)
 move(new Vector3(36*rand()-18,0,19*rand()-9))
 const errs=sim.overlaps()
 if(errs.length){console.log(name,j,errs);break}
}
assert.deepEqual(sim.overlaps(),[])
console.log('Passed 1500 drag paths')
