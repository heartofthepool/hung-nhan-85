// Chạm logo → QR lớn; nhân viên quét, điền tên → chỉ lên đơn; tên trên thẻ; thu hồi; đổi mã; 21h30–4h che kín; in A4
const { chromium } = require('playwright'); const assert=require('assert'), path=require('path'), fs=require('fs');
(async()=>{ const b=await chromium.launch(), store={orders:{},config:{},accts:{}}, pages=[], errs=[], base='https://app.test/';
async function mk(url,o={}){ const c=o.c||await b.newContext({viewport:o.v||{width:390,height:844},screen:o.v||{width:390,height:844}}), p=await c.newPage(); p.on('pageerror',e=>errs.push(e.message));
 await c.route('https://app.test/**',r=>{ const f=path.join(__dirname,'..',new URL(r.request().url()).pathname.replace(/\/$/,'/index.html')); fs.existsSync(f)?r.fulfill({path:f}):r.fulfill({status:404,body:''}); });
 await p.exposeFunction('__fbBackend',async r=>{ if(r.op==='list') return Object.entries(store[r.col]).map(([id,data])=>({id,data})); if(r.op==='get') return store[r.col][r.id]||null;
  for(const o of r.ops){ if(o.op==='set') store[o.col][o.id]=o.data; else delete store[o.col][o.id]; for(const g of pages) if(!g.isClosed()) await g.evaluate(ch=>window.__fbDeliver&&__fbDeliver(ch),{col:o.col,id:o.id,data:o.op==='set'?o.data:null}).catch(()=>{}); } return true; });
 await p.addInitScript({path:path.resolve(__dirname,'mockfb.js')}); await c.clock.install({time:new Date('2026-12-25T10:00:00+07:00')}).catch(()=>{});
 if(url!==null) await p.goto(url||base); pages.push(p); await p.waitForTimeout(900); return p; }
const on=p=>p.evaluate(()=>[...document.querySelectorAll('.screen.on')].map(x=>x.id).join()), W=(p,t=350)=>p.waitForTimeout(t);
const at=(p,t)=>p.clock.setSystemTime(new Date('2026-12-'+t+'+07:00')).then(()=>W(p,5600));
const A=await mk(); await A.fill('#fbEmail','q@h.vn'); await A.fill('#fbPass','quan123'); await A.click('#fbForm button'); await W(A,600); await A.evaluate(()=>setPw('mk99')); await W(A);
assert.deepEqual(await A.evaluate(()=>['21:29','21:30','23:59','00:00','03:59','04:00','12:00'].map(h=>opNightAt(Date.parse('2026-12-28T'+h+':00+07:00')))),[false,true,true,true,true,false,false]);
assert.deepEqual(await A.evaluate(()=>['25T22:30','26T02:00','26T21:29','26T21:30','27T02:00'].map(h=>opNightAt(Date.parse('2026-12-'+h+':00+07:00')))),[false,false,false,true,true]);
// QR
await A.click('.logo-card'); await A.waitForSelector('#qrBox svg'); await A.waitForFunction(()=>!document.querySelector('#qrPr').disabled); assert.equal(await on(A),'qrs'); await A.screenshot({path:'/tmp/o-qr.png'});
const url=()=>A.evaluate(async()=>{ const r=await staffAcc(false); return location.origin+location.pathname+staffHash({e:r.e,p:r.p,b:OP.qb,o:1}); });
await A.click('[data-qb=cs2]'); await A.waitForFunction(()=>OP.qr); const U2=await url(); await A.click('[data-qb=cs1]'); await A.waitForFunction(()=>OP.qr); const U=await url(); assert.notEqual(U,U2); assert.equal(U,await url());
fs.writeFileSync('/tmp/o-poster.jpg',Buffer.from(await A.evaluate(async()=>{ const a=new Uint8Array(await (await fetch(OP.qr.url)).arrayBuffer()); let s=''; a.forEach(x=>s+=String.fromCharCode(x)); return btoa(s); }),'base64')); fs.writeFileSync('/tmp/o-poster.pdf',Buffer.from(await A.evaluate(async()=>{ const a=new Uint8Array(await OP.qr.pdf.arrayBuffer()); let s=''; a.forEach(x=>s+=String.fromCharCode(x)); return btoa(s); }),'base64')); fs.writeFileSync('/tmp/o-url',U);
await A.click('#qrs [data-act=home]'); assert.equal(await on(A),'start');
// quét
const N=await mk(U); assert.equal(await on(N),'op'); await N.screenshot({path:'/tmp/o-name.png'}); await N.click('#opForm button'); assert.equal(await on(N),'op'); await N.fill('#opName','  Lan  <b>'); await N.click('#opForm button'); await W(N,600); assert.equal(await on(N),'sales'); assert.equal(await N.evaluate(()=>OP.s.n),'Lan <b>');
await N.evaluate(()=>{ OP.s.n='Lan'; opSave(); opHash(); opReg(); opGo(); }); await W(N);
assert(!await N.isVisible('[data-act=salesHome]')); assert(!await N.isVisible('.todaybtn')); assert.equal(await N.textContent('#opWho'),'Lan');
for(const f of ['toStart','leaveSales','enterAdmin','goThuChi','goAdmin']){ await N.evaluate(f=>{ window[f](); document.querySelector('#modalRoot').innerHTML=''; },f); assert.equal(await on(N),'sales',f); }
await N.evaluate(()=>{ handleUtterance('hai bún cá rô bàn năm','ptt'); handleUtterance('một bánh đa cá thu mang về','ptt'); handleUtterance('đoàn hai mươi bát thập cẩm','ptt'); }); await W(N,500); assert.deepEqual(Object.values(store.orders).map(o=>o.by),['Lan','Lan','Lan']);
await A.evaluate(()=>goSales('cs1')); await W(A,800); assert.equal(await A.$$eval('#colL .by',a=>a.map(x=>x.textContent).join()),'Lan,Lan,Lan'); await A.evaluate(()=>{ handleUtterance('một bún cá bò','ptt'); const o=S.orders[0]; editByText(o.id,'thêm một coca'); markOk(S.orders[1].id); }); await W(A,1500); assert.equal(Object.values(store.orders)[3].by,undefined); await A.screenshot({path:'/tmp/o-cards.png'}); assert((await A.textContent('#colL')).includes('Lan · sửa: máy quán')); await A.evaluate(()=>toggleExpand(S.orders[0].id)); assert((await A.textContent('#colL .detail .by')).includes('Order: Lan'));
// tải lại, mở địa chỉ trần, quét lại: vẫn là Lan, vẫn khóa ở màn đơn
await N.reload(); await W(N,900); assert.equal(await on(N),'sales'); const id=await N.evaluate(()=>OP.s.id); await N.goto(base); await W(N,900); assert.equal(await on(N),'sales'); assert.equal(await N.evaluate(()=>OP.s.id),id); await N.goto(base+'?x=1'); await N.goto(U); await W(N,900); assert.equal(await on(N),'sales'); assert.equal(Object.keys(store.config.dangnhap.l).length,1);
// mở link đang dùng ở nơi khác (thêm vào MH chính): cùng phiên
const H=await mk(await N.evaluate(()=>location.href)); assert.equal(await H.evaluate(()=>OP.s.id+OP.s.n),id+'Lan'); await H.close();
// đêm
await at(N,'26T21:29:30'); assert(!await N.isVisible('#opNight')); await at(N,'26T21:30:01'); assert(await N.isVisible('#opNight')); await N.reload(); await W(N,900); assert(await N.isVisible('#opNight')); await at(N,'27T03:59:30'); assert(await N.isVisible('#opNight')); assert.equal((await N.innerText('#opNight')).trim(),''); const n0=Object.keys(store.orders).length; await N.evaluate(()=>handleUtterance('một bún cá rô','ptt')); assert.equal(Object.keys(store.orders).length,n0); await N.screenshot({path:'/tmp/o-night.png'}); await at(N,'27T04:00:00'); assert(!await N.isVisible('#opNight')); assert.equal(await on(N),'sales');
// máy chủ quán mở QR: vào chế độ order, mở địa chỉ thường lại về trang chủ
const O=await mk(null,{c:A.context()}); await O.goto(U); await W(O,900); assert.equal(await on(O),'op'); await O.goto(base+'?y=1'); await W(O,900); assert.notEqual(await on(O),'op'); await O.close();
// đổi cơ sở + thoát phải có mật khẩu
await N.click('[data-act=pickSalesBranch]'); await N.waitForSelector('.modal input[type=password]'); await N.fill('.modal input','mk99'); await N.click('.modal form .btn:last-child'); await N.waitForSelector('[data-sbr=cs2]'); await N.click('[data-sbr=cs2]'); await W(N); assert.equal(store.config.dangnhap.l[id].b,'cs2'); await N.reload(); await W(N,900); assert.equal(await N.evaluate(()=>S.deviceBranch),'cs2');
await N.click('#opWho'); await N.screenshot({path:'/tmp/o-who.png'}); await N.click('.modal [data-act=opExit]'); await N.waitForSelector('.modal input[type=password]'); await N.evaluate(()=>document.querySelector('#modalRoot').innerHTML='');
// thu hồi
await A.setViewportSize({width:390,height:844}); await A.evaluate(()=>{ markAuth(); enterAdmin(); }); await A.click('[data-tab=login]'); await W(A); await A.screenshot({path:'/tmp/o-adm.png',fullPage:true}); await A.click('[data-oprv]'); await A.click('#opRvOk'); await W(N,500); assert.equal(await on(N),'op'); assert((await N.textContent('#opBox')).includes('thu hồi')); await N.screenshot({path:'/tmp/o-rv.png'});
await N.reload(); await W(N,900); assert.equal(await on(N),'op'); await N.goto(base+'?z'); await N.goto(U); await W(N,900); assert.equal(await on(N),'op'); assert(!await N.$('#opName'));
await A.click('[data-oprs]'); await W(N,500); assert.equal(await on(N),'sales');
// đổi người
await N.click('#opWho'); await N.click('#opChg'); assert.equal(await on(N),'op'); await N.fill('#opName','Minh'); await N.press('#opName','Enter'); await W(N,500); assert.equal(await on(N),'sales'); assert(store.config.dangnhap.l[id].out);
// đổi mã: máy đang dùng bị khóa, mã cũ chết, quét mã mới là chạy tiếp
await A.evaluate(()=>{ staffAcc(true).then(a=>opResetAll(a.e)); }); await W(N,900); assert((await N.textContent('#opBox')).includes('Mã QR đã đổi')); const X=await mk(U); assert((await X.textContent('#opBox')).includes('Mã QR đã đổi')); assert.equal(await on(X),'op'); const U3=await url(); assert.notEqual(U3,U); await N.goto(base+'?q'); await N.goto(U3); await W(N,1200); assert.equal(await on(N),'sales'); assert.equal(await N.evaluate(()=>OP.s.n),'Minh');
// thoát
await N.click('#opWho'); await N.click('.modal [data-act=opExit]'); await N.fill('.modal input[type=password]','sai'); await N.click('.modal form .btn:last-child'); await W(N); assert(await N.evaluate(()=>!!OP.s)); await N.fill('.modal input[type=password]','mk99'); await N.click('.modal form .btn:last-child'); await W(N,1600); assert.equal(await on(N),'start');
for(const p of [A,N]) assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
console.log('ERR',errs); assert(!errs.length); await b.close(); })().catch(e=>{console.error('FAIL',e);process.exit(1);});
