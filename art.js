const paths = {
  start:
    '<path fill="#fd5a46" d="M2 4L11 2V11L2 13Z"/><path fill="#00995f" d="M11 2L21 4V13L11 11Z"/><path fill="#3780ed" d="M2 13L11 11V20L2 22Z"/><path fill="#ffc330" d="M11 11L21 13V22L11 20Z"/>',
  about:
    '<path fill="#fff2cc" d="M2 4H22V21H2Z"/><path fill="#23a260" d="M4 18q3-8 10 0Z"/><circle cx="9" cy="11" r="4" fill="#ffb08d"/><path d="M15 9h5m-5 4h5m-5 4h5"/>',
  work: '<path fill="#ffc036" d="M1 4H9L12 7H21V20H1Z"/><path d="M1 20L4 10H23L20 20Z" fill="#ffdf69"/>',
  music:'<rect x="1" y="5" width="22" height="15" rx="2" fill="#ff6848"/><rect x="4" y="8" width="16" height="6" fill="#fff3be"/><path d="M7 11h2m6 0h2M6 19l2-3h8l2 3"/>',
  arcade:
    '<path d="M2 9Q3 6 7 6H17Q21 6 22 10L23 17Q23 23 16 16H8Q1 23 1 17Z" fill="#aa94ff"/><path d="M7 9v6M4 12h6" stroke-width="2.6"/><path d="M15 13v-2m4 1v-2" stroke="#ff3d32" stroke-width="3"/>',
  contact: '<path fill="#fff2cb" d="M1 5H23V20H1Z"/><path fill="#ffb144" d="M1 5L12 14L23 5Z"/>',
  sound:
    '<path fill="#ffd756" d="M2 9H6L12 4V20L6 15H2Z"/><path class="muted" stroke="#bb291e" stroke-width="2.4" d="M15 9l7 7m0-7-7 7"/><path class="unmuted" d="M15 8q4 4 0 8M18 5q7 7 0 14"/>',
  edit: '<path fill="#ffcb3f" d="M2 22L4 15L17 2L22 7L9 20Z"/><path d="M14 5l5 5M4 15l5 5"/>',
}
export function icon(id) {
  return (
    '<svg aria-hidden="true" width="24" viewBox="0 0 24 24" fill="none" stroke="#211e24" stroke-width="1.6" stroke-linejoin="round">' +
    paths[id] +
    '</svg>'
  )
}
export const bot = `<svg aria-hidden="true" viewBox="0 0 140 104" fill="var(--bot,#ffbf24)" stroke="#221f23" stroke-width="3.4" stroke-linejoin="round">
<g class="head"><path d="M70 36L77 9" stroke-width="5"/><circle cx="77" cy="10" r="8" fill="var(--tip,#fc5542)"/>
<rect x="10" y="46" width="119" height="31" rx="10" fill="#fa5b49"/><rect x="18" y="25" width="104" height="71" rx="18"/>
<path d="M25 46Q25 31 43 31H94" fill="none" stroke="#fff1c2" stroke-width="4"/>
<rect x="30" y="39" width="80" height="42" rx="14" fill="#27253a"/>
<g class="pupils" stroke="none" fill="#fcf4c6"><rect x="45" y="49" width="10" height="19" rx="5"/><rect x="85" y="49" width="10" height="19" rx="5"/></g>
<path d="M64 64q6 8 12 0" stroke="#fff4d0" stroke-linecap="round" fill="none"/>
<path d="M37 67h7m52 0h7" stroke="#ff7a84" stroke-width="4"/></g>
<path d="M7 96Q5 80 25 80Q46 80 43 99Q38 104 33 100Q27 105 21 100Q12 103 7 96ZM97 98Q95 80 114 80Q136 80 133 97Q128 104 121 100Q115 104 108 100Q100 103 97 98Z"/>
<path d="M21 100v-9m12 9v-9m75 9v-9m13 9v-9" fill="none" stroke-linecap="round"/></svg>`
const letters = {
  S: 'M1 0H7V2H2V3H6L7 4V8L6 9H0V7H5V5.5H1L0 4.5V1Z',
  U: 'M0 0H2.3V7H4.7V0H7V8L6 9H1L0 8Z',
  J: 'M1 0H7V8L6 9H1L0 8V5H2.3V7H4.7V2H1Z',
  A: 'M1.3 0H5.7L7 1.3V9H4.7V6H2.3V9H0V1.3ZM2.3 2V4H4.7V2Z',
  Y: 'M0 0H2.3V3H4.7V0H7V4L6 5H4.7V9H2.3V5H1L0 4Z',
  P: 'M0 0H6L7 1V5L6 6H2.3V9H0ZM2.3 2V4H4.7V2Z',
  L: 'M0 0H2.3V7H7V9H0Z',
}
export function title() {
  const paths = [...'SUJAY PAUL']
    .map((s, i) =>
      s === ' ' ? '' : `<path transform="translate(${i * 7.95 - (i > 5 ? 3.8 : 0)} 0)" d="${letters[s]}"/>`,
    )
    .join('')
  return `<svg role="img" aria-label="Sujay Paul" viewBox="-2 -1 80 13" stroke="#211e31" stroke-linejoin="round" stroke-width=".28" fill-rule="evenodd">
 <g transform="translate(1 .8)" fill="#24243e">${paths}</g><g transform="translate(.6 .48)" fill="#ffa53b">${paths}</g><g fill="#fff0c5">${paths}</g></svg>`
}
export const portrait = '<img src="/sujay.png" alt="Pixel portrait of Sujay Paul">'
const bolt='<svg aria-hidden="true" viewBox="0 0 12 16"><path fill="currentColor" d="M6 0h5L8 6h4L3 16l2-7H0z"/></svg>'
const flip='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 10a9 9 0 0 1 15-5l3 4m-6 0h6V3M21 14a9 9 0 0 1-15 5l-3-4m6 0H3v6"/></svg>'
const symbols=[
'M6 4h12v16H6zM9 8h6v8H9zM3 8h3m-3 4h3m-3 4h3m12-8h3m-3 4h3m-3 4h3M10 1v3m4-3v3m-4 16v3m4-3v3',
'M3 21l2-6L17 3l4 4L9 19zM5 15l4 4m5-13 4 4',
'M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0M11 4V1h2v3M7 14l3-4 3 4 3-4',
'M5 7a8 8 0 1 0 12-1M5 17 16 6M8 20 19 9M3 12 12 3m0 11 6 4M17 3l3-2 2 2-6 6']
function symbol(i){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"><path d="'+symbols[i]+'"/></svg>'}
export function profile() {
  return `<div class="valley" aria-hidden="true"></div>
 <div class="tape"><span>01 / ABOUT ME</span><div class="traceLine" aria-hidden="true"></div><small>ECE • YEAR 02</small><div id="cvActions" hidden><button id="viewCV">View CV</button><button id="printCV">Download ↓</button></div></div>
 <div class="me">
 <div class="photo">
  <button id="pass" aria-pressed="false" aria-label="Flip Sujay Paul’s profile card">
   <span class="passFace"><span id="portrait">${portrait}</span>
   <strong>SUJAY PAUL</strong><span class="flipIcon">${flip}</span></span>
   <span class="passBack"><span class="passHead">SUJAY PAUL</span>
   <span class="passArt">${bot}</span><span class="passType">ECE · YEAR 02</span>
   <span class="passLine">I build with wires, pencils and thread.</span>
   <span class="serial"></span><span class="flipIcon">${flip}</span></span>
  </button>
  <button data-go="contact" class="reach">${icon('contact')} Contact me ↗</button>
 </div>
 <div class="bio"><h2><button class="myName" aria-controls="pass">Sujay Paul</button></h2>
 <p>I’m a second-year B.Tech student in <b>Electronics &amp; Communication Engineering</b>. I build small machines, from motorised cars to robotic hands. Off the workbench, I draw, design in Illustrator and Photoshop, and work with thread and yarn.</p></div>
 <div class="specs">
 <div class="school"><h3>Education</h3>
 <button class="degree" aria-label="Light up my circuit" aria-pressed="false"><b>B.Tech · Year 2</b><span>Electronics &amp; Communication Engineering</span>
 <svg viewBox="0 0 130 26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 18h21l8-9h8l3-4 4 8 4-8 4 8 3-4h11l8 9h19m13 0h20"/><path d="M3 15h5v6H3zm119 0h5v6h-5zM95 14h13v4H95zM97 14V9q4-9 9 0v5z" class="bulb"/><path d="M92 3l2 3m17 0 2-3m-2 8h5m-29 0h5" class="shine"/></svg></button></div>
 <div class="skills"><h3>Interests</h3><div class="interests">${['Electronics','Drawing','Embroidery','Crochet'].map((n,i)=>'<button data-chapter="'+[0,1,3,4][i]+'">'+symbol(i)+n+'<span>↗</span></button>').join('')}</div></div>
 <div class="kit"><h3>Design tools</h3><div class="software">
 <button data-tool="ai" aria-haspopup="dialog"><b>Ai</b>Illustrator<span>↗</span></button>
 <button data-tool="ps" aria-haspopup="dialog"><b>Ps</b>Photoshop<span>↗</span></button>
 </div></div>
 </div>
 <button class="worklink action" data-go="work">Explore my work <span>↓</span></button>
 </div>`
}
