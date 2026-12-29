async function address(country,point,request=fetch){
 const url=new URL('https://photon.komoot.io/reverse')
 url.search=new URLSearchParams({lat:point.latitude,lon:point.longitude,limit:1})
 const response=await request(url,{signal:AbortSignal.timeout(12000),redirect:'error'})
 if(!response.ok)throw Error('Photon 查询失败 HTTP '+response.status)
 const feature=(await response.json()).features?.[0]
 const p=feature?.properties
 if(!p?.countrycode)throw Error('未找到候选地址')
 if(p.countrycode.toLowerCase()!==country)throw Error('返回国家与所选地区不匹配')
 const [lon,lat]=feature.geometry?.coordinates||[]
 const rad=Math.PI/180
 const a=Math.sin((lat-point.latitude)*rad/2)**2+Math.cos(lat*rad)*Math.cos(point.latitude*rad)*Math.sin((lon-point.longitude)*rad/2)**2
 const distance=Math.round(12742000*Math.asin(Math.sqrt(a)))
 if(!Number.isFinite(distance)||distance>250)throw Error('附近 250 米内无可靠候选点')
 const street=[p.housenumber,p.street].filter(Boolean).join(' ')
 if(!p.street&&!p.name)throw Error('仅定位到区域，缺少街道或地标')
 const parts=[p.street?street:p.name,p.locality,p.district,p.city,p.state,p.postcode,p.country]
 return {country,candidate:[...new Set(parts.filter(Boolean))].join(', '),nearby:p.name||null,
  distanceMeters:distance,hasHouseNumber:Boolean(p.street&&p.housenumber),verified:false,
  source:'Photon / © OpenStreetMap contributors https://www.openstreetmap.org/copyright'}
}
module.exports=address
