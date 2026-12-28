import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {serveBuild} from './build-test.mjs'

// Test submission without sending test data to an external service.
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--disable-webgl']})
try{
 const p=await browser.newPage({viewport:{width:390,height:844}})
 const errors=[],requests=[]
 p.on('pageerror',e=>errors.push(e.message))
 await serveBuild(p)
 await p.waitForSelector('.powered')
 await p.route('https://formsubmit.co/**',async route=>{
  const r=route.request()
  requests.push({url:r.url(),body:Object.fromEntries(new URLSearchParams(r.postData()))})
  if(requests.length===2)return route.abort()
  const json=requests.length===1?{success:'false',message:'This form needs Activation.'}:{success:'true'}
  await route.fulfill({json,headers:{'Access-Control-Allow-Origin':'*'}})
 })
 await p.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight))
 const sender=p.getByLabel('Your email'),message=p.getByLabel('Message',{exact:true})
 const button=p.locator('.machine .deliver'),status=p.locator('.machine .status')
 const note='Hello Sujay,\nবাংলা & + = ?'
 await sender.fill('test+mail@example.org')
 await message.fill('   ')
 await button.click()
 assert.equal(requests.length,0)
 await message.fill(note)
 await p.evaluate(()=>{const form=document.querySelector('.machine');form.requestSubmit();form.requestSubmit()})
 await p.waitForFunction(()=>document.querySelector('.machine .status').textContent.includes('pending'))
 assert.equal(requests.length,1)
 assert.equal(await message.inputValue(),note)
 assert.equal(requests[0].url,'https://formsubmit.co/ajax/sujaypaul.builds@gmail.com')
 assert.equal(requests[0].body.email,'test+mail@example.org')
 assert.equal(requests[0].body.message,note)
 await button.click()
 await p.waitForFunction(()=>document.querySelector('.machine .status').textContent.includes('unconfirmed'))
 assert.equal(await message.inputValue(),note)
 await button.click()
 await p.waitForFunction(()=>document.querySelector('.machine .status').textContent.includes('Message sent'))
 assert.equal(await message.inputValue(),'')
 assert.equal(await sender.inputValue(),'')
 assert.equal(requests.length,3)
 assert.deepEqual(errors,[])
 console.log(await status.innerText(),'Verified validation, single submission, encoding, activation, network failure and success.')
}finally{await browser.close()}
