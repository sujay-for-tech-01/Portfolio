// Screen-printed inlays, all drawn in the same 200 × 300 trim.
export function cover(id,title,artist,year){
  const ink='#191b21', bone='#fff1cd'
  const [paper,print,accent]=[
    ['#e7d8a9',ink,'#bd3420'],[ink,'#fae6b8','#d57b45'],['#e6debe',ink,'#d33e25'],['#245644',bone,'#efbd54'],['#e0a44d',ink,'#782019'],
    ['#352150',bone,'#ff774a'],['#97dddd','#0b264a','#0078ad'],['#ee703f',ink,'#ffee8c'],['#1f4951',bone,'#f6b755']
  ][id]
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
  const prints=[
    many(8,i=>`<path fill="${i%2?ink:accent}" transform="translate(${i*32-17} ${(i*53)%70+83})" d="M0 0L-33 91H-6V180H6V91H33Z"/>`),
    '<circle cx="57" cy="164" r="42"/><circle cx="144" cy="164" r="42" fill="none" stroke="#f0ebe0" stroke-width="2"/><path d="M0 218H200V245H0Z"/>',
    '<path d="M92 76L35 178L100 171L67 246L170 134L101 145L153 76Z"/>',
    many(15,i=>`<ellipse cx="100" cy="161" rx="92" ry="${8+i*5}" transform="rotate(${i*12} 100 161)" stroke="${accent}" fill="none" stroke-width="2"/>`),
    '<path d="M0 222L54 134H71L80 84H119L133 187L158 132L200 225V251H0Z"/>',
    '<circle cx="112" cy="148" r="72"/>'+many(9,i=>`<path d="M0 ${135+i*8}H200" stroke="#352150" stroke-width="${1+i*.68}"/>`)+'<path d="M0 191L41 153L82 181L162 170L200 144V257H0Z" fill="#17172e"/><path d="M103 181L1 246M109 181L171 246" stroke="#ff9695" stroke-width="4"/>',
    '<circle cx="128" cy="131" r="48" fill="#fff6da"/>'+many(10,i=>`<path d="M-10 ${122+i*11}q39 -32 99 4t128 -12v31H-10Z" stroke="#a4efe5" stroke-width="2" fill="${i<5?accent:print}"/>`),
    '<circle cx="60" cy="146" r="53"/><path d="M0 224L200 112V250H0Z" fill="#cf3128"/><path d="M0 250L200 138V250Z" fill="#27233b"/>'+many(5,i=>`<path d="M${36*i+24} ${238-20*i}v18h25v-31Z"/>`),
    '<circle cx="104" cy="155" r="70"/><path fill="#e07244" d="M0 234V177Q70 112 146 184L210 116V256H0Z"/><path d="M0 155Q84 237 200 174V260H0Z" fill="#113337"/><path d="M69 219Q120 211 175 219T50 233T139 247" fill="none" stroke="#e99a64" stroke-width="2"/>'
  ]
  return `<svg viewBox="0 0 200 300" aria-hidden="true">
  <rect width="200" height="300" fill="${paper}"/>
  <g fill="${accent}">${prints[id]}</g>
  <path fill="${paper}" d="M0 0H200V71H0ZM0 251H200V300H0Z"/>
  <g fill="${print}"><text x="10" y="24" font-family="monospace" font-size="13" font-weight="bold" letter-spacing="2">${id<5?artist.toUpperCase():''}</text>
  <text x="10" y="60" font-family="Anton" font-size="32" textLength="180" lengthAdjust="spacingAndGlyphs">${title.toUpperCase()}</text>
  <text x="10" y="283" font-size="17" font-weight="bold" font-family="monospace">${year}</text>
  <rect y="257" x="10" width="180" height="2"/></g></svg>`
}
