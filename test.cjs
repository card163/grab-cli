const {order,amount}=require('./grab'),assert=require('node:assert/strict'),fs=require('node:fs')
;(async()=>{
const b=await require('playwright').chromium.launch({channel:'chrome'})
try{
const p=await b.newPage(),dir=fs.mkdtempSync(require('os').tmpdir()+'/grab-')
p.setDefaultTimeout(2000)
let price
await p.route('**/*',r=>r.fulfill({contentType:'text/html',body:`
<meta charset="utf-8"><div id="restaurant">Example Kitchen</div><button onclick="add.hidden=false">Chicken Rice</button>
<button hidden id="add" onclick="cart.hidden=false">Add to basket</button>
<button hidden id="cart" onclick="review.hidden=false">Checkout</button>
<section hidden id="review"><div id="basket">1 x Chicken Rice</div><div id="address">Example Address</div><div id="payment">Visa •• 1234</div><div id="total">${price}</div>
<button onclick="document.body.innerHTML='Order confirmed'">Place order</button></section>`}))
for(const [country,s,limit] of [['my','RM 22.50',22.5],['th','฿125',125],['vn','55.000 ₫',55000]]){
price=s
const o={...require('./order.example.json'),id:country,country,limit,url:'https://food.grab.com/'+country+'/en/restaurant/example'}
await assert.rejects(order(p,{...o,limit:1},true,dir),/预算/)
await assert.rejects(order(p,{...o,address:'wrong'},true,dir),/address/)
await order(p,o,false,dir)
await order(p,o,true,dir)
await assert.rejects(order(p,o,true,dir),/EEXIST/)
}
assert.throws(()=>amount('RM 10','th'))
console.log('PASS')
}finally{await b.close()}
})()
