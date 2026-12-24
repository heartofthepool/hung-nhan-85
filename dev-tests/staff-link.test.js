// Link nhân viên: mở là bán được ngay; hủy link thì link cũ hết dùng
const { chromium } = require('playwright'); const assert=require('assert'); const path=require('path');
(async()=>{ const b=await chromium.launch(); const store={orders:{},config:{},accts:{}}, pages=[], errs=[]; const base='http://localhost:8123/index.html'; require('http').createServer((q,r)=>{ require('fs').readFile(path.resolve(__dirname,'..'+q.url.split('?')[0]),(e,d)=>{ r.writeHead(e?404:200,{'content-type':q.url.endsWith('.js')?'text/javascript':'text/html'}); r.end(d||''); }); }).listen(8123).unref();
async function mk(url){ const c=await b.newContext({viewport:{width:430,height:932}}), p=await c.newPage(); p.on('pageerror',e=>errs.push(e.message));
 await p.exposeFunction('__fbBackend',async r=>{ if(r.op==='list') return Object.entries(store[r.col]).map(([id,data])=>({id,data})); if(r.op==='get') return store[r.col][r.id]||null;
  for(const o of r.ops){ if(o.op==='set') store[o.col][o.id]=o.data; else delete store[o.col][o.id]; for(const g of pages) await g.evaluate(ch=>window.__fbDeliver&&__fbDeliver(ch),{col:o.col,id:o.id,data:o.op==='set'?o.data:null}).catch(()=>{}); } return true; });
 await p.addInitScript({path:path.resolve(__dirname,'mockfb.js')}); await p.goto(url||base); pages.push(p); await p.waitForTimeout(700); return p; }
const on=p=>p.evaluate(()=>[...document.querySelectorAll('.screen.on')].map(x=>x.id).join());
const A=await mk(); await A.fill('#fbEmail','q@h.vn'); await A.fill('#fbPass','quan123'); await A.click('#fbForm button'); await A.waitForTimeout(500);
await A.evaluate(()=>{ show('admin'); admTab='settings'; renderAdmin(); window.__L=null; Object.defineProperty(navigator,'clipboard',{value:{writeText:t=>{ __L=t; return Promise.resolve(); }},configurable:true}); });
const link=async sel=>{ await A.click(sel); await A.waitForSelector('#nvCopy'); await A.click('#nvCopy'); await A.waitForTimeout(100); const u=await A.evaluate(()=>__L); return u; };
const L=await link('[data-nvlink=cs2]'); console.log('dài link',L.length); require('fs').writeFileSync('/tmp/L',L); assert(!L.includes('quan123')); await A.waitForTimeout(300); await A.screenshot({path:'/tmp/qr.png'}); assert(await A.$('.qr svg')); await A.click('.modal [data-close]');
const L2=await link('[data-nvlink=cs2]'); assert.equal(L2,L); await A.click('.modal [data-close]'); assert.equal(Object.keys(store.accts).length,1);
const N=await mk(L); console.log('nhân viên thấy',await on(N),await N.evaluate(()=>S.deviceBranch)); assert.equal(await on(N),'sales'); assert.equal(await N.evaluate(()=>S.deviceBranch),'cs2');
await N.evaluate(()=>handleUtterance('hai cá rô','ptt')); await N.waitForTimeout(300); assert.equal(await A.evaluate(()=>S.orders.length),1);
await N.goto(base+'?a=1'); await N.waitForTimeout(1500); console.log(await N.evaluate(()=>[localStorage.getItem('mockUser'),localStorage.getItem('hn85_acc')&&1,$('#fbErr').textContent,FB.ready])); assert.equal(await on(N),'sales');
const X=await mk(); assert.equal(await on(X),'fbLogin');
await A.evaluate(()=>staffDialog('cs1',true)); await A.waitForSelector('#nvCopy'); await A.click('#nvCopy'); await A.waitForTimeout(200); const L3=await A.evaluate(()=>__L); assert.notEqual(L3,L); assert.equal(Object.keys(store.accts).length,1);
const O=await mk(L); console.log('link cũ',await on(O),await O.textContent('#fbErr')); assert.equal(await on(O),'fbLogin'); const M=await mk(L3); assert.equal(await on(M),'sales'); assert.equal(await A.evaluate(()=>savedAcc().e),'q@h.vn');
console.log('ERR',errs); assert(!errs.length); await b.close(); process.exit(0); })().catch(e=>{console.error('FAIL',e);process.exit(1);});
