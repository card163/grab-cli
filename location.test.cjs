const {execFileSync}=require('node:child_process')
const fs=require('node:fs'),assert=require('node:assert/strict')
const {locate}=require('./grab')
const home=fs.mkdtempSync(require('os').tmpdir()+'/grab-location-')
const run=(...args)=>execFileSync(process.execPath,['grab','location',...args],{env:{...process.env,HOME:home},stdio:'pipe'})
const file=c=>home+'/.grab-cli/'+c+'.location.json'
;(async()=>{
 const browser=await require('playwright').chromium.launch({channel:'chrome'})
 try{
  for(const [c,latitude,longitude] of [['my',3.14,101.69],['th',13.75,100.5],['vn',10.78,106.7]]){
   run(c,String(latitude),String(longitude))
   assert.equal(fs.statSync(file(c)).mode&0o777,0o600)
   const ctx=await browser.newContext()
   await locate(ctx,JSON.parse(fs.readFileSync(file(c))))
   const p=await ctx.newPage()
   await p.route('**/*',r=>r.fulfill({contentType:'text/html',body:'mock'}))
   await p.goto('https://food.grab.com/'+c+'/en/')
   assert.deepEqual(await p.evaluate(()=>new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(({coords})=>resolve([coords.latitude,coords.longitude]),reject,{timeout:3000}))),[latitude,longitude])
   await ctx.close()
  }
  for(const args of [['my','91','0'],['my','0','181'],['my','','0'],['xx','0','0']])assert.throws(()=>run(...args))
  assert.equal(JSON.parse(fs.readFileSync(file('my'))).latitude,3.14)
  run('my','clear')
  assert(!fs.existsSync(file('my'))&&fs.existsSync(file('vn')))
  console.log('Location PASS')
 }finally{await browser.close();fs.rmSync(home,{recursive:true,force:true})}
})()
