import { onThemeChange, tone } from './theme.js'
export function nightShift(root){
 const canvas=document.createElement('canvas')
 canvas.className='nightCity'
 canvas.ariaHidden='true'
 root.prepend(canvas)
 function paint(force=false){
   const daytime=tone(true,false)
   const w=Math.max(182,Math.round(292*root.clientWidth/root.clientHeight)),h=292
   if(!force&&canvas.width===w&&canvas.height===h)return
   canvas.width=w;canvas.height=h
   const ctx=canvas.getContext('2d')
   let seed=83
   const rn=()=>((seed=seed*16807%2147483647)/2147483647)
   const rect=(x,y,a,b,color)=>{ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),a,b)}
   const dot=(x,y,color)=>rect(x,y,1,1,color)
   for(let k=0;k<w*.32;k++)dot(w*rn(),14+178*rn(),rn()>.8?tone('#fffefaee', '#e6d7ac99'):tone('#ffffffaa', '#a5cbc647'))
   const sky=ctx.createLinearGradient(0,80,0,269)
   ;[tone('#b8e0f100', '#294a5000'),tone('#b8e0f1ad', '#294a5085'),tone('#e6eff1', '#32565a'),tone('#ffe8c1', '#9d6440'),tone('#ffd5a6', '#f18939')].forEach((s,i)=>sky.addColorStop(i/4,s))
   rect(0,80,w,189,sky)
   for(let i=0;i<58;i++)rect(rn()*w,191+rn()*60,Math.ceil(rn()*54),rn()>.5?1:2,tone('#fffefaad', '#fac4902b'))
   // Broken banks of afternoon cloud at two depths.
   if(daytime) for(const [u,y,r] of [[.06,154,26],[.48,110,19],[.95,138,42],[.59,189,13]]){
     const left=Math.round(w*u)
     for(let k=-r;k<=r;k++){
       const h=Math.max(1,Math.round((1-Math.abs(k/r))*(.3*r+3*Math.sin(k*.4))))
       rect(left+k,y-h,1,h,'#fffdf9b8')
     }
     rect(left-r/2,y+2,r,1,'#fffdf99e')
   }
   const cx=.78*w
   for(let i=-26;i<26;i++){
     if(i>0&&i%4===0)continue
     const half=Math.round(Math.sqrt(676-i*i))
     rect(cx-half,222+i,half*2,1,i<0?tone('#ffb259', '#ffce71'):tone('#ff8d49', '#ff9b44'))
   }
   for(let j=0;j<3;j++){
     const building=[tone('#d6b7a0', '#674b37'),tone('#93acb5', '#293a3b'),tone('#577788', '#101e24')][j]
     for(let x=-5;x<w;){
       const width=4+Math.floor(rn()*(6+4*j))
       const roof=224+9*j+Math.floor(16*rn())-Math.floor(27*rn()**3)
       rect(x,roof,width,275-roof,building)
       rect(x+1,roof-2,Math.ceil(width*.45),2,building)
       if(rn()>.72){
         rect(x+3,roof-9,1,8,building)
         dot(x+3,roof-10,'#ff8136')
       }
       if(j)for(let y=roof+2;y<266;y+=3)for(let a=x+2;a<x+width-1;a+=3){
         if(rn()<.57)continue
         rect(a,y,2,1,rn()>.54?tone('#fff0c4', '#f9b45d'):tone('#b7cdd1', '#5b8785'))
       }
       x+=width+Math.floor(rn()*3)
     }
   }
   // Radio mast, elevated night train and overhead cables.
   const mast=12
   for(let y=0;y<78;y++){
     const n=Math.floor(y/9)
     dot(mast-n,y+179,tone('#3c5263', '#0b181e'));dot(mast+n,y+179,tone('#3c5263', '#0b181e'))
     if(!(y%9))rect(mast-n,y+179,n*2+1,1,tone('#3c5263', '#0b181e'))
     else if(y>17)dot(mast-n+(y%9)*n/4,y+179,tone('#3c5263', '#0b181e'))
   }
   rect(mast-2,194,5,1,tone('#3c5263', '#0b181e'));rect(mast-1,178,3,2,'#ff6624')
   for(let x=0;x<w;x++){
     if(!(x%62))rect(x,222,2,38,tone('#425769', '#10191e'))
     dot(x,224+4*Math.sin(Math.PI*(x%62)/62),tone('#425769', '#10191e'))
     dot(x,226+4*Math.sin(Math.PI*(x%62)/62),tone('#425769', '#10191e'))
   }
   rect(0,258,w,34,tone('#f8f6ef', '#091619'))
   rect(0,258,w,1,tone('#445765', '#648078'))
   rect(0,261,w,1,tone('#a79e87', '#1b3034'))
 }
 onThemeChange(()=>paint(true))
 new ResizeObserver(()=>paint()).observe(root)
 paint()
 const train=document.createElement('div')
 train.className='commuter'
 train.ariaHidden='true'
 train.innerHTML='<i></i>'.repeat(4)
 root.prepend(train)
}
