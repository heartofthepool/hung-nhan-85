// Đơn đã xóa → thẻ xám dưới Đang ăn, có giờ xóa, chạm mở chi tiết, khôi phục; không tính doanh thu
const { chromium } = require('playwright'); const assert=require('assert');
(async()=>{ const b=await chromium.launch(), errs=[];
for(const [n,w,h] of [['phone',430,932],['ipad',1024,768]]){ const c=await b.newContext({viewport:{width:w,height:h},screen:{width:w,height:h},hasTouch:true}),p=await c.newPage(); p.on('pageerror',e=>errs.push(e.message)); await p.addInitScript(()=>{window.FIREBASE_CONFIG=null;});
 await p.goto('file://'+require('path').resolve(__dirname,'../index.html')); await p.waitForTimeout(300);
 await p.evaluate(()=>{ enterSales('cs1'); S.settings.demo=false; S.orders=[]; ['hai bún đặc biệt một không hành','một thập cẩm 40k','đoàn 20 người 20 cá rô','hai cá thu một trà đào'].forEach(t=>handleUtterance(t,'ptt')); S.orders.forEach(o=>o.demo=false); markOk(S.orders[1].id); });
 await p.waitForTimeout(900); const T=s=>p.$$eval(s,a=>a.map(x=>x.innerText.replace(/\s+/g,' ')));
 const before=await p.evaluate(()=>validOrders().length);
 await p.evaluate(()=>{ swDelete(S.orders[0].id); S.orders[0].deletedAt-=60000; swDelete(S.orders[2].id); }); await p.waitForTimeout(900);
 const g=await T('#rGone .card'); console.log(n,g); assert.equal(g.length,2); assert(/^XÓA \d+:\d\d Đoàn 20: 20 Cá rô/.test(g[0]),g[0]); assert.equal((await T('#rActive .card')).length,1); assert.equal(await p.evaluate(()=>validOrders().length),before-2);
 const y=await p.evaluate(()=>[document.querySelector('#rActive .card').getBoundingClientRect().bottom,document.querySelector('#rGone .card').getBoundingClientRect().top,document.querySelector('#rGone .card').getBoundingClientRect().height]); assert(y[1]>=y[0]); assert(y[2]<=44,'thẻ nhỏ '+y[2]); await p.screenshot({path:'/tmp/x-'+n+'1.png'});
 await p.tap('#rGone .card:nth-of-type(3) .cbody'); await p.waitForTimeout(400); const d=await T('#rGone .detail, #rGone .gonef'); console.log(d); assert(/110\.000đ/.test(d.join()) && /Xóa lúc/.test(d.join())); assert(await p.evaluate(()=>document.querySelector('#rGone [data-undel]').getBoundingClientRect().bottom<=document.querySelector('#colR').getBoundingClientRect().bottom+1),'nút Khôi phục phải thấy được'); await p.screenshot({path:'/tmp/x-'+n+'2.png'});
 await p.evaluate(()=>hiddenDialog()); const hd=(await T('.modal'))[0]; assert(/2 đơn đã xóa/.test(hd)&&/đã xóa lúc/.test(hd)); await p.evaluate(()=>{document.querySelector('#modalRoot').innerHTML='';});
 await p.tap('#rGone [data-undel]'); await p.waitForTimeout(700); assert.equal((await T('#rGone .card')).length,1); assert.equal((await T('#colL .card')).length,2);
 await p.evaluate(()=>{ S.orders.forEach(o=>{ if(o.deletedAt) o.deletedAt-=86400000; }); renderSales(); }); assert(!await p.$('#rGone'),'hôm sau tự hết'); await c.close(); }
console.log('ERR',errs); assert(!errs.length); await b.close(); })().catch(e=>{console.error('FAIL',e.message);process.exit(1);});
