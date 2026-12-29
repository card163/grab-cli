const address=require('./address.cjs'),assert=require('node:assert/strict')
;(async()=>{
 const point={latitude:3.1579,longitude:101.7123}
 const mock=(properties,coordinates=[101.7123,3.1579])=>async url=>{
  assert.equal(url.searchParams.get('lat'),'3.1579')
  assert.equal(url.searchParams.get('lon'),'101.7123')
  return {ok:true,json:async()=>({features:[{properties,geometry:{coordinates}}]})}
 }
 const props={countrycode:'MY',street:'Jalan Ampang',name:'Cafe',city:'Kuala Lumpur'}
 const result=await address('my',point,mock(props))
 assert.equal(result.candidate,'Jalan Ampang, Kuala Lumpur')
 assert.equal(result.verified,false)
 assert.equal(result.hasHouseNumber,false)
 await assert.rejects(address('vn',point,mock(props)),/国家/)
 await assert.rejects(address('my',point,mock(props,[101,3])),/250/)
 await assert.rejects(address('my',point,mock(null)),/未找到/)
 await assert.rejects(address('my',point,async()=>({ok:false,status:429})),/429/)
 console.log('Address PASS')
})()
