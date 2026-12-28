import { onThemeChange, tone } from './theme.js'
// Paint separate pixel planes. Their scroll speeds follow their depth.
export function valley(parent){
 const redraw = () => paintValley(parent)
 onThemeChange(redraw)
 redraw()
}
function paintValley(parent){
 let seed=491
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const W=560,H=318
 let c
 function layer(id){
  let pic=parent.querySelector('.'+id)
  if (!pic) {
    pic=document.createElement('canvas')
    pic.className=id;pic.width=W;pic.height=H
    parent.append(pic)
  }
  c=pic.getContext('2d')
  c.clearRect(0,0,W,H)
 }
 const band=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function disk(x,y,rx,ry,col){
  for(let j=-ry;j<=ry;j++){
   const d=Math.round(rx*Math.sqrt(1-j*j/(ry*ry)))
   band(x-d,y+j,d*2+1,1,col)
  }
 }
 function cloud(x,y,r){
  for(let j=0;j<7;j++){
   let dx=rand()*r-r/2,w=5+Math.floor(rand()*r*.36)
   let h=Math.max(2,Math.round(.56*w*(1-Math.abs(dx)/r)))
   disk(x+dx,y-1,w,h,tone('#ffead0', '#fff8bf'))
   disk(x+dx-1,y-4,w-1,h-1,tone('#fffff7', '#fffbe0'))
  }
  band(x-r,y,2*r,18,'#0000');c.clearRect(x-r,y,r*2,23)
  for(let j=0;j<6;j++)band(x+(rand()-.65)*r,y+j*2,rand()*r*.52+3,1,tone('#ffffff', '#fffbd8'))
 }
 layer('daySky')
 const sky=c.createLinearGradient(0,0,0,195)
 ;[tone('#93c7dc', '#244047'),tone('#b9dfed', '#66756b'),tone('#fff2d7', '#e8a054'),tone('#ffd6a3', '#ffbe55'),tone('#fff5d8', '#f27034')].forEach((v,j)=>sky.addColorStop(j/4,v))
 band(0,0,W,H,sky)
 const glow=c.createRadialGradient(462,84,15,462,84,87)
 glow.addColorStop(0,tone('#fff7be', '#fffac3'));glow.addColorStop(1,tone('#fff6ca00', '#fff39300'))
 band(373,0,183,173,glow)
 disk(462,84,27,27,tone('#fffdf4', '#fffee3'))
 for(let j=0;j<6;j++)band(425,90+j*4,68,1,tone('#ffd587', '#ffe399'))
 layer('highCloud')
 for(const cl of [[12,91,92],[59,70,38],[157,92,57],[256,64,58],[423,102,72],[544,65,58],[542,83,62]])cloud(...cl)
 layer('horizon')
 function ridge(level,color,scale,trees){
   let rough=0
   for(let x=0;x<W;x++){
    rough=rough*.942+(rand()-.5)*1.75
    let y=level-scale*(.54*Math.cos(x/45)+.31*Math.sin(x/18)+.15*Math.sin(x/6))+rough
    y+=Math.sin(Math.PI*x/W)*28
    band(x,y,1,H-y+1,color)
    if(trees&&rand()<.44)pine(x,y+1,4+Math.round(rand()*trees),color)
   }
 }
 function pine(x,y,h,col,hi){
  band(x-1,y-h,2,h,col)
  for(let i=0;i<h*.89;i++){
    const d=Math.round(i*(.17+.08*Math.sin(i*26/h)+rand()*.059))
    band(x-d,y-h+i,d*2+1,1,col)
    if(hi&&rand()>.45)band(x+d*.44,y-h+i,Math.max(1,d*.48),1,hi)
  }
 }
 ridge(135,tone('#d6bec1', '#c06836'),36,0);ridge(157,tone('#aca8b3', '#8c5133'),27,7);ridge(177,tone('#8099a1', '#594336'),27,12)
 ridge(205,tone('#567e82', '#2e3833'),32,14)
 band(0,221,W,97,tone('#89bfc5', '#6a5036'))
 for(let j=0;j<350;j++)band(rand()*W,222+rand()*44,7+rand()*27,1,rand()>.5?tone('#d6eff2', '#e0a052'):tone('#a7d8db', '#ac6937'))
 layer('ripples')
 for(let j=0;j<135;j++)band(rand()*W,222+rand()*39,4+rand()*17,1,j%4?tone('#fffff3', '#ffbd61'):tone('#fff3bd', '#fff1ab'))
 layer('lowPines')
 ridge(245,tone('#476867', '#1e2e2e'),27,15)
 for(let i=0;i<40;i++){
  const dx=rand()*88
  pine(i%2?dx:W-dx,258,46+rand()*(1-dx/100)*119,tone('#2c565a', '#182629'),tone('#4c8277', '#344036'))
 }
 layer('verge')
 for(const x of [23,510]){
  const y=x===23?98:144
  band(x,y,3,177,tone('#354557', '#111f22'));band(x+2,y,1,170,tone('#b47642', '#614931'))
  for(const off of [5,15]){
   band(x-8,y+off,19,2,tone('#354557', '#111f22'))
   for(const k of [-6,8])band(x+k,y+off-3,2,4,tone('#354557', '#111f22'))
  }
 }
 for(const k of [-6,8]){
  for(let x=0;x<W;x++){
   let y=x<23?101-(23-x)*.41:x<510?101+(x-23)*.095+Math.sin((x-23)*Math.PI/487)*65:147-(x-510)*.41
   band(x+k,y,1,1,tone('#354557', '#111f22'))
  }
 }
 for(const [x,y] of [[31,100],[516,147]]){disk(x,y-2,3,2,tone('#354557', '#111f22'));band(x+1,y-6,2,3,tone('#354557', '#111f22'));band(x-5,y-1,4,1,tone('#354557', '#111f22'))}
 for(let x=0;x<W;x++){
   const y=266+13*Math.sin(x/93)+9*Math.sin(x/29)-22*Math.cos(x/90)
   band(x,y,1,H-y+1,tone('#b8c5a5', '#101c1e'))
   for(let j=0;j<5;j++){
    const t=y+rand()*17-8
    band(x,t,2,rand()*6+2,rand()>.5?tone('#849d7b', '#25342d'):tone('#9eb18d', '#3e4232'))
   }
 }
}
