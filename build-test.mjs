import {resolve,sep} from 'node:path'
export async function serveBuild(page,home='dist/visitor.html'){
  await page.route('**/*',route=>{
    const u=new URL(route.request().url())
    if (u.origin!=='http://localhost:3000')return route.abort()
    if(u.pathname==='/')return route.fulfill({path:home,contentType:'text/html'})
    const path=resolve('dist','.'+u.pathname)
    if (!path.startsWith(resolve('dist')+sep))return route.abort()
    return route.fulfill({path})
  })
  await page.goto('http://localhost:3000/',{timeout:150000})
}
