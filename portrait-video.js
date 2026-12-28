export function portraitCurrent(host, motion) {
  const video = document.createElement('video')
  video.className = 'currentArt'
  video.setAttribute('aria-hidden','true')
  video.muted = video.defaultMuted = true
  video.loop = video.playsInline = video.disablePictureInPicture = true
  video.preload = 'none'
  video.src = '/portrait.mp4'
  video.defaultPlaybackRate = video.playbackRate = 0.65
  host.prepend(video)
  let visible = false
  function sync() {
    if (!visible || document.hidden) return video.pause()
    if (motion.matches) {
      video.pause()
      if (!video.currentTime) video.currentTime = 1
    } else video.play().catch(()=>{})
  }
  new IntersectionObserver(([entry])=>{
    visible = entry.isIntersecting
    sync()
  }).observe(host)
  motion.addEventListener('change', sync)
  document.addEventListener('visibilitychange', sync)
}
