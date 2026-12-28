import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {serveBuild} from './build-test.mjs'

// Intercept both handoffs so the test never opens a mailbox or sends email.
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--disable-webgl']})
try{
 const p=await browser.newPage({viewport:{width:390,height:844}})
 const errors=[],posts=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(r.method()==='POST')posts.push(r.url())})
 await p.addInitScript(()=>{
  window.drafts=[]
  window.open=url=>window.drafts.push(url)
  document.addEventListener('click',e=>{
   const link=e.target.closest('a[href^="mailto:"]')
   if(link){e.preventDefault();window.drafts.push(link.href)}
  })
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async value=>{window.copied=value}}})
 })
 await serveBuild(p)
 await p.waitForSelector('.powered',{timeout:60000})
 await p.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight))
 const message=p.getByLabel('Message',{exact:true})
 const gmail=p.getByRole('button',{name:'Open in Gmail'})
 const mail=p.getByRole('button',{name:'Open in mail app'})
 const subject='বাংলা & Hello + #1?'
 const note='Hi Sujay,\nThis is a test. বাংলা &bcc=example + = % # 👋'
 await message.fill('   ')
 await gmail.click()
 assert.deepEqual(await p.evaluate(()=>window.drafts),[])
 await p.getByLabel('Subject',{exact:true}).fill(subject)
 await message.fill(note)
 await gmail.click()
 await mail.click()
 const drafts=await p.evaluate(()=>window.drafts)
 assert.equal(drafts.length,2)
 const [web,app]=drafts.map(x=>new URL(x))
 assert.equal(web.origin,'https://mail.google.com')
 assert.equal(web.searchParams.get('view'),'cm')
 assert.equal(web.searchParams.get('to'),'sujaypaul.builds@gmail.com')
 assert.equal(app.protocol,'mailto:')
 assert.equal(app.pathname,web.searchParams.get('to'))
 assert.equal(web.searchParams.get('su'),subject)
 assert.equal(app.searchParams.get('subject'),subject)
 for(const url of [web,app]){
  assert.equal(url.searchParams.get('body'),note.replaceAll('\n','\r\n'))
  assert.equal(url.searchParams.has('bcc'),false)
 }
 assert.equal(await message.inputValue(),note)
 await p.getByRole('button',{name:'Copy text'}).click()
 assert.equal(await p.evaluate(()=>window.copied),note)
 assert.deepEqual(posts,[])
 assert.deepEqual(errors,[])
 console.log('Verified Gmail, mailto, encoding, copy, validation and draft retention without sending.')
}finally{await browser.close()}
