import {$,reduced} from './start.js'


const shutter=new Audio('/sound/snap.mp3')

function mechanical(){
 if($('.sound').ariaPressed!=='true')return
 shutter.currentTime=0
 shutter.volume=.66
 shutter.play().catch(()=>{})
}

export function typewriter(field){
 const mirror=$('.mirror'),carriage=$('.track i')
 function locate(){
  mirror.style.width=field.clientWidth+'px'
  const caret=document.createElement('span')
  caret.textContent='\u200b'
  mirror.replaceChildren(field.value.slice(0,field.selectionStart),caret,field.value.slice(field.selectionStart))
  const line=parseFloat(getComputedStyle(field).lineHeight)
  const machine=field.form
  const reserved=machine.offsetHeight-field.parentElement.offsetHeight+parseFloat(getComputedStyle(machine.parentElement).paddingBottom)
  const limit=Math.max(line*2,Math.min(innerHeight*.34,innerHeight-reserved-28))
  const height=Math.min(Math.max(line+8,mirror.offsetHeight+8),limit)
  field.style.height=height+'px'
  field.parentElement.style.height=height+'px'
  const pad=Math.max(0,field.clientHeight-mirror.offsetHeight-5)
  field.style.paddingTop=pad+"px"
  mirror.style.top=pad+"px"
  const x=(caret.offsetLeft+field.getBoundingClientRect().left-carriage.parentElement.getBoundingClientRect().left)+'px'
  carriage.style.left=x
 }
 for(const e of ['input','focus','click','keyup','scroll','select'])field.addEventListener(e,locate)
 new ResizeObserver(locate).observe(field)
 document.fonts.ready.then(locate)
 window.addEventListener('resize',locate)
 field.addEventListener('selectionchange',locate)
 locate()
}

function camera(){
 document.body.insertAdjacentHTML('beforeend',`<dialog class="instant" aria-label="Sujay Paul CV">
 <div class="cvbar"><button id="saveCV">Download PDF ↓</button><button id="zoomCV">Zoom +</button><button aria-label="Close CV" id="closeCV">×</button></div>
 <img class="sheet" src="/resume.png" alt="Sujay Paul’s one-page CV. Select to zoom.">
 <div class="snapshot"><div class="camera"><div class="flash"></div><div class="viewfinder"></div><div class="stripe"></div><div class="lens"></div><i></i><div class="slot"><div class="film"><img alt="" src="/resume.png"></div></div></div>
 <a download="Sujay-Paul-CV.pdf">Save PDF directly ↓</a></div></dialog>`)
 const d=$('.instant'),a=$('.snapshot a')
 a.href='/Sujay-Paul-CV.pdf'
 $('#cvActions').hidden=false
 let timer
 function show(print){
  clearTimeout(timer)
  d.classList.toggle('printing',print)
  $('.sheet').classList.remove('zoomed')
  if(!d.open)d.showModal()
  d.scrollTop=d.scrollLeft=0
  $('#zoomCV').textContent='Zoom +'
  if(!print)return
  if(!reduced.matches)mechanical()
  timer=setTimeout(()=>a.click(),reduced.matches?0:2130)
 }
 $('#viewCV').onclick=()=>show(false)
 $('#printCV').onclick=$('#saveCV').onclick=()=>show(true)
 $('#closeCV').onclick=()=>d.close()
 d.onclose=()=>{clearTimeout(timer);shutter.pause()}
 a.onclick=()=>clearTimeout(timer)
 d.onclick=e=>{if(e.target===d)d.close()}
 $('#zoomCV').onclick=$('.sheet').onclick=()=>{
  const zoom=$('.sheet').classList.toggle('zoomed')
  $('#zoomCV').textContent=zoom?'Fit':'Zoom +'
  if(!zoom)d.scrollTop=d.scrollLeft=0
 }
}

export function setupPress(){
 if(!$('.instant'))camera()
}
