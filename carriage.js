// The paper runs between the platen and the type basket.
export const platen = `<div class="platen" aria-hidden="true"><b></b><b></b></div>`
const strikers=Array.from({length:47},(_,i)=>{
 const a=(i-23)*.029
 const x=400+Math.sin(a)*310,y=359-Math.cos(a)*309
 return '<rect x="'+(x-2)+'" y="'+y+'" width="4" height="56" rx="2" fill="url(#nickel)" transform="rotate('+a*57.296+' '+x+' '+y+')"/>'
}).join('')
export const basket=`<svg class="basket" aria-hidden="true" viewBox="0 0 800 122">
<defs>
<linearGradient id="nickel"><stop stop-color="#545149"/><stop offset=".35" stop-color="#f2eadf"/><stop offset=".7" stop-color="#99938b"/><stop offset="1" stop-color="#504a42"/></linearGradient>
<linearGradient id="cream"><stop stop-color="#9e9469"/><stop offset=".025" stop-color="#fff4c1"/><stop offset=".09" stop-color="#d7cd98"/><stop offset=".28" stop-color="#ece4bd"/><stop offset=".67" stop-color="#e5dcaf"/><stop offset=".89" stop-color="#ccc28e"/><stop offset=".96" stop-color="#f6eebc"/><stop offset="1" stop-color="#918862"/></linearGradient>
<linearGradient id="sheen" x2="0" y2="1"><stop stop-color="#ffffed" stop-opacity=".64"/><stop offset=".12" stop-color="#fff" stop-opacity="0"/><stop offset=".78" stop-color="#6f5c39" stop-opacity=".13"/><stop offset=".87" stop-color="#fff" stop-opacity=".64"/><stop offset="1" stop-color="#b4a565" stop-opacity=".22"/></linearGradient>
<radialGradient id="reel"><stop stop-color="#121112"/><stop offset=".7" stop-color="#383634"/><stop offset=".89" stop-color="#141417"/><stop offset=".97" stop-color="#524e49"/><stop offset="1" stop-color="#181516"/></radialGradient>
<g id="spool"><ellipse rx="75" ry="31" fill="url(#reel)"/><ellipse rx="41" ry="20" fill="#100f0d"/><ellipse cy="-7" rx="36" ry="19" fill="#8e8356"/><ellipse cy="-11" rx="36" ry="17" fill="url(#cream)" stroke="#fff6cd"/></g>
<path id="chassis" d="M6 123 L16 84 Q17 72 32 72 L191 72 Q202 72 208 82 Q211 88 220 88 H580 Q589 88 592 82 Q598 72 609 72 H768 Q783 72 784 84 L794 123Z"/>
</defs>
<use href="#spool" x="143" y="74"/><use href="#spool" x="657" y="74"/>
<path d="M158 102 Q400 -34 642 102Z" fill="#151417"/>
${strikers}
<path d="M192 112 Q400 51 608 112Z" fill="#171519"/>
<use href="#chassis" fill="url(#cream)"/><use href="#chassis" fill="url(#sheen)"/>
<g stroke="#785b36" fill="none" opacity=".78" stroke-width="1.45">
<path d="M302 104h72m52 0h72m-185 4h58m58 0h58"/>
<path d="M380 105q20-22 40 0-20 21-40 0Z"/><path d="M393 105l7-6 7 6-7 6Z" fill="#a98044"/>
</g>
</svg>`
export const caps=`<div class="keys">${'QWERTYUIOP'.split('').map(letter=>'<button type="button" tabindex="-1">'+letter+'</button>').join('')}</div>`
