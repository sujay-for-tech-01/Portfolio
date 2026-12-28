import {chromium} from 'playwright'
import {serveBuild} from './build-test.mjs'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--disable-webgl']})
try{
 const page=await b.newPage({viewport:{width:1366,height:768},hasTouch:true})
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 await serveBuild(page)
 await page.waitForSelector('.ready3D',{timeout:50000})
 await page.waitForTimeout(1300)
 await page.screenshot({path:'/tmp/Sujay-Canopy.jpg',quality:96})
 const box=s=>page.locator(s).boundingBox()
 const reset=async()=>{await page.click('#restore',{timeout:2500});await page.waitForTimeout(310)}
 const glass=await box('.glass')
 await page.mouse.move(glass.x+glass.width*.4,glass.y+glass.height*.45)
 await page.mouse.down()
 await page.mouse.move(glass.x+glass.width*.4-24,glass.y+glass.height*.45,{steps:6})
 await page.mouse.up();await page.waitForTimeout(450)
 console.log('Monitor',glass.x,(await box('.glass')).x,await page.evaluate(()=>scrollY))
 assert(Math.abs((await box('.glass')).x-glass.x)>4)
 assert(await page.evaluate(()=>scrollY===0))
 await reset()
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(660)
 await page.screenshot({path:'/tmp/Sujay-Canopy-Mobile.jpg',quality:96})
 const keys=await box('#wake')
 const client=await page.context().newCDPSession(page)
 const x=Math.min(220,keys.x+keys.width*.78),y=keys.y+.53*keys.height
 console.log('Keyboard',keys,x,y)
 for(let i=0;i<=8;i++)await client.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x,y:y+11*i}]})
 await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 await page.waitForTimeout(650)
 const after=await box('#wake')
 console.log('Keyboard after drag',after)
 await page.screenshot({path:'/tmp/keyafter.jpg'})
 assert(after.y>keys.y+28)
 await reset()
 await page.tap('#rightDesk');await page.waitForTimeout(500)
 await page.screenshot({path:'/tmp/rightside.jpg'})
 assert.deepEqual(errors,[])
}finally{await b.close()}
