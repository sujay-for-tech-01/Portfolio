import {keySounds} from './key-sounds.js'
import { nightShift } from './skyline.js'
import {correspondence} from './hands.js'
import {platen,basket,caps} from './carriage.js'
import { $,reduced } from './start.js'
import { data } from './content.js'
import { setupPress, typewriter } from './press.js'
nightShift($('#arcade'))
$('#contact').innerHTML = `<video muted playsinline disablepictureinpicture loop preload="none" class="reaching" aria-hidden="true" poster="/gesture.webp" src="/reach.mp4"></video>
<form class="machine">
${platen}
<div class="stationery">
<div class="destination"><span>To</span><a class="address"></a></div>
<label class="subject">Subject<input name="subject" maxlength="120" autocomplete="off" placeholder="A quick hello"></label>

<div class="notearea"><textarea aria-label="Message" placeholder="Dear Sujay, …" name="message" maxlength="3000" required></textarea><div class="mirror"></div></div>
<div class="track"><i></i></div></div>
${basket}
<div class="keybed">${caps}
<div class="sendRow">
<button type="button" class="back" data-go="home" aria-label="Back to desk">↑ Desk</button>
<button type="submit" value="mail" aria-label="Open in mail app">Mail app <span aria-hidden="true">↗</span></button>
<button type="submit" value="gmail" class="deliver" aria-label="Open in Gmail">Gmail <span aria-hidden="true">↗</span></button>
</div></div>
<div class="mailHelp"><span role="status" aria-live="polite">Send from your account.</span>
<button type="button" class="copyNote">Copy text</button></div></form>`
const form=$('.machine'),field=form.elements.message,status=$('.machine [role=status]')
const hint=status.textContent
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
 if(!key)return
 field.focus({preventScroll:true})
 if(field.value.length-field.selectionEnd+field.selectionStart>=field.maxLength)return
 const letter=key.textContent.toLowerCase()
 field.setRangeText(letter,field.selectionStart,field.selectionEnd,'end')
 field.dispatchEvent(new InputEvent('input',{bubbles:true,data:letter,inputType:'insertText'}))
})
keySounds(form)
const address=form.querySelector('.address')
form.addEventListener('input',()=>{
 status.textContent=hint
 address.href=draft(false)
})
export function updateMail(){
 setupPress()
 address.textContent=data.email
 address.href=draft(false)
}
export function download(file, name) {
  const link = document.createElement('a')
  link.download = name
  link.href = URL.createObjectURL(file)
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 5000)
}

function hasMessage(){
 if(field.value.trim())return true
 status.textContent='Write a message first.'
 field.focus()
 return false
}

form.querySelector('.copyNote').onclick=async()=>{
 if(!hasMessage())return
 try{
  await navigator.clipboard.writeText(field.value)
  status.textContent='Message copied.'
 }catch{
  field.focus()
  field.select()
  status.textContent='Copy the selected text.'
 }
}

function draft(gmail){
 const encode=value=>encodeURIComponent(value.toWellFormed?.()??value)
 const subject=encode(form.elements.subject.value.trim()||'A quick hello')
 const body=encode(field.value.replace(/\n/g,'\r\n'))
 const recipient=encode(data.email).replace('%40','@')
 const base=gmail
  ? 'https://mail.google.com/mail/?view=cm&fs=1&to='+recipient+'&su='
  : 'mailto:'+recipient+'?subject='
 return base+subject+'&body='+body
}

form.onsubmit=e=>{
 e.preventDefault()
 if(!hasMessage())return
 if(!data.email){status.textContent='Contact is unavailable.';return}
 const gmail=e.submitter?.value==='gmail'
 if(gmail){
  status.textContent='Press Send in Gmail.'
  window.open(draft(true),'_blank','noopener,noreferrer')
 }else{
  status.textContent='Press Send in your app.'
  address.href=draft(false)
  address.click()
 }
}
