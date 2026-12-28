import {chromium} from 'playwright'
import {serveBuild} from './build-test.mjs'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--disable-webgl']})
try{
 const p=await b.newPage({viewport:{width:1280,height:768}})
 p.on('pageerror',e=>console.log(e.message.slice(0,180)))
 await serveBuild(p)
 await p.waitForSelector('.powered',{timeout:60000})
 const field=p.locator('.machine textarea')
 const pos=()=>p.evaluate(()=>['.stationery','.track','.keybed'].map(s=>Math.round(document.querySelector(s).getBoundingClientRect().top)))
 const delay=(n=400)=>p.waitForTimeout(n)
 for(const [width,height] of [[1280,768],[390,844],[320,568],[768,1024],[1440,900]]){
  await p.setViewportSize({width,height})
  await field.fill('')
  await p.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight))
  // Wait for the contact entrance to finish before measuring the paper feed.
  await p.waitForSelector('.tabs [data-go=contact].current',{state:'attached'})
  await delay()
  const empty=await pos()
  const shot=label=>p.screenshot({path:'/tmp/paper'+width+label+'.jpg',quality:95})
  await shot('empty')
  if(width===1280){
    await p.waitForFunction(()=>document.querySelector('.reaching').currentTime>1,{timeout:7000})
    await delay(900); await shot('touch')
    assert.equal(await p.locator('.spot').count(),0)
  }
  await p.locator('.keys button').first().click()
  assert.equal(await field.inputValue(),'q')
  await field.fill('Dear Sujay,\nI just saw your sketches.\nCan we talk?')
  await delay()
  const short=await pos()
  await shot('note')
  await field.fill('Long note '.repeat(200));await delay()
  const long=await pos()
  console.log(width,empty,short,long)
  assert(short[0]<empty[0] && long[0]<=short[0] && long[0]>=0)
  assert(Math.abs(empty[1]-long[1])<3)
  assert(await field.evaluate(el=>el.scrollHeight>el.clientHeight))
  await field.fill('A');await delay()
  assert(Math.abs((await pos())[0]-empty[0])<2)
 }
}finally{await b.close()}
