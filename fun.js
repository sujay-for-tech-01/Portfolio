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
<label class="from">From<input required type="email" name="email" maxlength="254" autocomplete="email" placeholder="Your email" aria-label="Your email"></label>

<div class="notearea"><textarea aria-label="Message" placeholder="Dear Sujay, …" name="message" maxlength="3000" required></textarea><div class="mirror"></div></div>
<div class="track"><i></i></div></div>
${basket}
<div class="keybed">${caps}
<div class="sendRow"><button type="button" class="back" data-go="home">↑ Back to desk</button><button type="submit" class="deliver">Open email <span>↗</span></button></div>
</div><div class="status" role="status"></div></form>`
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
 if(!key)return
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

form.onsubmit=e=>{
 e.preventDefault()
 if(!field.value.trim()){status.textContent='Write a message first.';field.focus();return}
 const note=field.value.trim()+'\n\nFrom '+form.elements.email.value.trim()
 location.href='mailto:'+data.email+'?subject=Portfolio&body='+encodeURIComponent(note)
 status.textContent='Finish sending in your email app.'
}
