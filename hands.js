// Short, retimed hand gesture. The process footage and final whiteout
// are excluded from the seamless forward-and-return loop.
export function correspondence(video,reduced){
 let visible=false
 const update=()=>{
  if(!visible||document.hidden||reduced.matches) video.pause()
  else video.play().catch(()=>{})
 }
 new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting
  update()
 }).observe(video)
 reduced.addEventListener('change',update)
 document.addEventListener('visibilitychange',update)
}
