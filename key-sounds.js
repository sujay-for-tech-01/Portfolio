// One recording, with short gaps so rapid keystrokes can overlap.
const samples=[[0,.135],[.185,.13],[.365,.17],[.585,.26],[.895,1.065],[2.01,.73]]
export function keySounds(form){
 const toggle=document.querySelector('.sound')
 const resource=fetch('/keys.wav').then(r=>r.arrayBuffer()).catch(()=>null)
 let context,decoded,serial=0,bus
 function unlock(){
  if(!window.AudioContext||toggle.ariaPressed!=='true')return
  context??=new AudioContext()
  if(context.state==='suspended')context.resume().catch(()=>{})
  if(!bus){
   bus=context.createBiquadFilter()
   bus.type="highshelf";bus.frequency.value=3400;bus.gain.value=-3.6
   const compressor=context.createDynamicsCompressor()
   compressor.threshold.value=-22;compressor.ratio.value=3;compressor.release.value=.1
   bus.connect(compressor).connect(context.destination)
  }
  decoded??=resource.then(bytes=>bytes&&context.decodeAudioData(bytes)).catch(()=>null)
 }
 async function strike(index,rate=1,volume=.67,delay=0){
  unlock()
  const buffer=await decoded
  if(!buffer||toggle.ariaPressed!=='true')return
  const source=context.createBufferSource(),amp=context.createGain()
  source.buffer=buffer
  source.playbackRate.value=rate
  amp.gain.value=volume*(.88+.12*Math.random())
  source.connect(amp).connect(bus)
  source.start(context.currentTime+delay,...samples[index])
 }
 form.addEventListener('focusin',unlock)
 form.addEventListener('pointerdown',unlock)
 form.addEventListener('keydown',e=>{
  unlock()
  if(e.metaKey||e.altKey||e.ctrlKey||e.isComposing)return
  if(e.key==='ArrowLeft')strike(3,1.3,.45)
  if(e.key==='ArrowRight'||e.key==='Tab')strike(2,1.12,.48)
 })
 form.addEventListener('input',e=>{
  if(e.isComposing)return
  const kind=e.inputType||''
  if(kind.startsWith('delete'))strike(3,1.04,.71)
  else if(kind==='insertLineBreak'||kind==='insertParagraph'){
   strike(4,1.04,.43)
   strike(5,1.34,.68,.065)
  }else if(e.data===' ')strike(2,.87,.58)
  else strike(serial++%2,.89+Math.random()*.15)
 })
}
