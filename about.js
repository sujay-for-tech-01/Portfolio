import {portraitCurrent} from "./portrait-video.js"
import { $, all, beep, clamp } from './start.js'
import { valley } from './valley.js'

export function wakeProfile(){
 valley($('.valley'))
 portraitCurrent($('#portrait'),matchMedia('(prefers-reduced-motion: reduce)'))
 const card=$('#pass')
 function flip(){
   const toBack=card.ariaPressed!=='true'
   card.ariaPressed=String(toBack)
   card.ariaLabel=toBack?'Show Sujay Paul’s portrait':'Flip Sujay Paul’s profile card'
   beep(toBack?523:740,toBack?740:523,.13)
 }
 card.onclick=$('.myName').onclick=flip
 $('.degree').onclick=e=>{
  const led=e.currentTarget,lit=led.ariaPressed!=='true'
  led.ariaPressed=String(lit)
  led.ariaLabel=lit?'Turn the circuit off':'Light up my circuit'
  beep(lit?290:690,lit?890:220,.16)
 }
 const modal=document.createElement('dialog')
 modal.className='toolDemo'
 modal.setAttribute('aria-labelledby','toolHeading')
 document.body.append(modal)
 function demo(tool){
   const ai=tool==='ai'
   modal.dataset.tool=tool
   modal.innerHTML=`<div class="demoTop"><h2 id="toolHeading">${ai?'Illustrator':'Photoshop'}</h2><button class="demoExit" aria-label="Close experiment">×</button></div>
    <div class="demoBody"><p>${ai?'Drag the orange points to bend the curve.':'Move the slider to grade the sunset.'}</p>
    <div class="sample">${ai?`<svg viewBox="0 0 320 158" aria-hidden="true">
     <path class="guides" fill="none" stroke="#487557" stroke-dasharray="3 3"/>
     <path class="spline" stroke="#133d32" stroke-width="5" fill="none"/>
     <path fill="#fff2ca" stroke="#163930" stroke-width="2" d="M22 85h10v10H22zm266-28h10v10h-10z"/></svg>
     <button aria-label="First control point" class="handle"></button><button aria-label="Second control point" class="handle"></button>`:
    '<canvas width="560" height="318"></canvas>'}</div>
    ${ai?'':'<input aria-label="Sunset colour" type="range" value="42" min="0" max="100">'}
    <div class="demoActions"><button class="restart">Reset</button><button data-chapter="2">See design work ↗</button></div></div>`
   const sample=modal.querySelector('.sample')
   $('.demoExit').onclick=()=>modal.close()
   $('.demoActions [data-chapter]').onclick=()=>modal.close()
   if(ai){
     const points=[[83,13],[214,144]]
     const handles=all('.toolDemo .handle')
     function move(i,x,y){
       points[i]=[Math.round(Math.max(11,Math.min(x,309))),Math.round(Math.max(11,Math.min(y,147)))]
       handles[i].style.left=points[i][0]*100/320+'%'
       handles[i].style.top=points[i][1]*100/158+'%'
       $('.spline').setAttribute('d','M27 90C'+points.join(' ')+' 293 62')
       $('.guides').setAttribute('d','M27 90L'+points[0]+'M293 62L'+points[1])
     }
     handles.forEach((b,i)=>{
      b.onpointerdown=e=>b.setPointerCapture(e.pointerId)
      b.onpointermove=e=>{
       if(!b.hasPointerCapture(e.pointerId))return
       const r=sample.getBoundingClientRect()
       move(i,(e.clientX-r.left)*320/r.width,(e.clientY-r.top)*158/r.height)
      }
      b.onkeydown=e=>{
       if(!e.key.startsWith('Arrow'))return
       e.preventDefault()
       move(i,points[i][0]+6*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),points[i][1]+6*((e.key==='ArrowDown')-(e.key==='ArrowUp')))
      }
     })
     $('.restart').onclick=()=>{move(0,83,13);move(1,214,144)}
   }else{
     const slider=$('.toolDemo input'),view=sample.firstChild
     const ctx=view.getContext('2d')
     for(const img of all('.valley canvas'))ctx.drawImage(img,0,0)
     slider.oninput=()=>{
       const f=clamp(slider.value/100)
       view.style.filter='hue-rotate('+(-92*f)+'deg) saturate('+(1+.56*f)+') brightness('+(1-.41*f)+')'
     }
     $('.restart').onclick=()=>{slider.value=0;slider.oninput()}
   }
   $('.restart').onclick()
   modal.showModal();beep(450,710)
 }
 modal.onclick=e=>{if(e.target===modal)modal.close()}
 for(const button of all('[data-tool]'))button.onclick=()=>demo(button.dataset.tool)
}
