import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { serveBuild } from './build-test.mjs'

const browser = await chromium.launch({executablePath: process.env.CHROME_PATH || undefined, args:['--disable-webgl']})
try {
  const p = await browser.newPage({viewport:{width:1280,height:800},colorScheme:'dark',reducedMotion:'reduce',hasTouch:true})
  const errors = []
  p.on('pageerror',e=>errors.push(e.message))
  await serveBuild(p)
  const toggle = p.getByRole('switch',{name:'Dark mode'})
  const open = async () => {
    await p.waitForSelector('.powered',{timeout:60000})
    await p.locator('.enter').click()
    await p.waitForSelector('#bar.grove')
    await p.evaluate(()=>document.fonts.ready)
  }
  const check = async mode => {
    assert.equal(await p.locator('html').getAttribute('data-theme'), mode)
    assert.equal(await toggle.getAttribute('aria-checked'), String(mode==='dark'))
    assert.equal(await p.locator('#bar').evaluate(el=>getComputedStyle(el).backgroundColor),
      mode==='light'?'rgb(255, 254, 248)':'rgb(18, 31, 33)')
    assert.equal(await p.locator('.valley canvas').count(),6)
  }
  const sample = () => p.evaluate(()=>['.daySky','.nightCity','#game'].map((s,i)=>{
    const ctx=document.querySelector(s).getContext('2d')
    return [...ctx.getImageData(1,i===1?259:2,1,1).data].join(',')
  }))
  const screenshot = async name => {
    if (process.env.THEME_SHOTS) await p.screenshot({path:process.env.THEME_SHOTS+'/'+name+'.jpg',quality:90})
  }
  await open()
  await check('light')
  await screenshot('light')
  const day = await sample()
  await toggle.click()
  await check('dark')
  await screenshot('dark')
  const night = await sample()
  day.forEach((color,i)=>assert.notEqual(night[i],color))
  await p.reload()
  await open()
  await check('dark')
  await toggle.press('Space')
  await check('light')
  assert.deepEqual(await sample(),day)
  for(const width of [1280,941,881,811,796,741,740,621,428,390,360,320]){
    await p.setViewportSize({width,height:800})
    await p.evaluate(()=>scrollTo(0,document.querySelector('#home').offsetHeight-innerHeight))
    await p.waitForSelector('#bar.grove')
    const fits=await p.evaluate(()=>[...document.querySelectorAll('#bar button')].every(btn=>{
      const r=btn.getBoundingClientRect()
      return r.x>=0 && r.right<=innerWidth+1 && btn.clientWidth+1>=btn.scrollWidth &&
        btn.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    }))
    console.log('Taskbar',width,fits)
    assert(fits)
    if(width===390)await screenshot('phone')
  }
  await toggle.tap()
  await check('dark')
  await p.locator('.tabs [data-go=contact]').tap()
  await p.waitForSelector('.tabs [data-go=contact].current')
  const field=p.locator('.machine textarea')
  await field.fill('Theme draft')
  await toggle.tap()
  await check('light')
  assert.equal(await field.inputValue(),'Theme draft')
  assert.deepEqual(errors,[])
  console.log('Theme controls, canvas, storage and draft checks passed.')
} finally {
  await browser.close()
}
