import {keySounds} from './key-sounds.js'
import { nightShift } from './skyline.js'
import {correspondence} from './hands.js'
import {platen,basket,caps} from './carriage.js'
import { $,reduced } from './start.js'
import { data } from './content.js'
import { setupPress, typewriter } from './press.js'
nightShift($('#arcade'))
$('#contact').innerHTML = `<video muted playsinline disablepictureinpicture loop preload="none" class="reaching" aria-hidden="true" poster="/gesture.webp" src="/reach.mp4"></video>
<form class="machine" method="post">
<input type="text" autocomplete="off" name="_honey" hidden tabindex="-1">
${platen}
<div class="stationery">
<div class="destination"><span>To</span><a class="address"></a></div>
<label class="from">From<input required type="email" name="email" maxlength="254" autocomplete="email" placeholder="Your email" aria-label="Your email"></label>

<div class="notearea"><textarea aria-label="Message" placeholder="Dear Sujay, …" name="message" maxlength="3000" required></textarea><div class="mirror"></div></div>
<div class="track"><i></i></div></div>
${basket}
<div class="keybed">${caps}
<div class="sendRow"><button type="button" class="back" data-go="home">↑ Back to desk</button><button type="submit" class="deliver">Send <span aria-hidden="true">↗</span></button></div>
</div><div class="status" role="status" aria-live="polite" aria-atomic="true"></div></form>`
const form=$('.machine'),field=form.elements.message,status=$('.machine .status')
correspondence($('.reaching'),reduced)
typewriter(field)
form.addEventListener('input',e=>{
 if(reduced.matches)return
 const key=e.data?.length===1 && Array.from(form.querySelectorAll('.keys button')).find(k=>k.textContent===e.data.toUpperCase())
 if(key)key.animate([{translate:'0 0'},{translate:'0 4px'},{translate:'0 0'}],{duration:165})
})
const capsRow=form.querySelector('.keys')
capsRow.addEventListener('pointerdown',e=>e.preventDefault())
capsRow.addEventListener('click',e=>{
 const key=e.target.closest('button')
 if(!key||field.readOnly)return
 field.focus({preventScroll:true})
 if(field.value.length-field.selectionEnd+field.selectionStart>=field.maxLength)return
 const letter=key.textContent.toLowerCase()
 field.setRangeText(letter,field.selectionStart,field.selectionEnd,'end')
 field.dispatchEvent(new InputEvent('input',{bubbles:true,data:letter,inputType:'insertText'}))
})
keySounds(form)
form.addEventListener('input',()=>{status.textContent=''})
export function updateMail(){
 setupPress()
 form.action='https://formsubmit.co/ajax/'+data.email
 $('.address').textContent=data.email
 $('.address').href='mailto:'+data.email
}
export function download(file, name) {
  const link = document.createElement('a')
  link.download = name
  link.href = URL.createObjectURL(file)
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 5000)
}

const deliver=form.querySelector('.deliver')
const sender=form.elements.email
const caption=deliver.firstChild
form.onsubmit=async e=>{
 e.preventDefault()
 if(deliver.disabled||form.elements._honey.value)return
 if(!field.value.trim()){status.textContent='Write a message first.';field.focus();return}
 if(!data.email){status.textContent='Contact is unavailable.';return}
 const body=new URLSearchParams({
  email:sender.value.trim(),
  message:field.value.trim(),
  _subject:'Sujay Paul • Portfolio message',
  _honey:''
 })
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),120000)
 const slowNotice=setTimeout(()=>{status.textContent='Still sending. Keep this tab open.'},8000)
 deliver.disabled=sender.readOnly=field.readOnly=true
 caption.nodeValue='Sending… '
 form.setAttribute('aria-busy','true')
 status.textContent=''
 try{
  const response=await fetch(form.action,{
   method:'POST',body,headers:{Accept:'application/json'},
   credentials:'omit',signal:controller.signal
  })
  const result=await response.json()
  if(!response.ok||!['true',true].includes(result?.success)){
   status.textContent=/activat/i.test(result?.message||'')?'Email setup pending. Draft kept.':'Not sent. Please try again.'
   return
  }
  form.reset()
  field.dispatchEvent(new Event('input'))
  status.textContent='Message sent. Thank you!'
 }catch{
  status.textContent='Send unconfirmed. Draft kept.'
 }finally{
  clearTimeout(slowNotice)
  clearTimeout(timer)
  deliver.disabled=sender.readOnly=field.readOnly=false
  caption.nodeValue='Send '
  form.removeAttribute('aria-busy')
 }
}
