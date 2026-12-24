// Dán khóa ở máy A → máy B tự chuyển sang Soniox; xóa ở A → B về bộ cũ
const { chromium } = require('playwright'); const assert=require('assert'); const path=require('path');
(async()=>{ const b=await chromium.launch(); const store={orders:{},config:{}}, pages=[], errs=[];
async function mk(){ const c=await b.newContext({viewport:{width:1024,height:768}}), p=await c.newPage(); p.on('pageerror',e=>errs.push(e.message));
 await p.exposeFunction('__fbBackend',async r=>{ if(r.op==='list') return Object.entries(store[r.col]).map(([id,data])=>({id,data})); if(r.op==='get') return store[r.col][r.id]||null;
  for(const o of r.ops){ if(o.op==='set') store[o.col][o.id]=o.data; else delete store[o.col][o.id]; for(const g of pages) await g.evaluate(ch=>window.__fbDeliver&&__fbDeliver(ch),{col:o.col,id:o.id,data:o.op==='set'?o.data:null}).catch(()=>{}); } return true; });
 await p.addInitScript(()=>{ window.webkitSpeechRecognition=window.SpeechRecognition=function(){ this.start=()=>{}; this.stop=()=>{}; }; navigator.mediaDevices||Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:()=>Promise.reject(new Error('x'))}}); });
 await p.addInitScript({path:path.resolve(__dirname,'mockfb.js')}); await p.goto('file://'+path.resolve(__dirname,'../index.html')); pages.push(p); await p.waitForTimeout(400);
 await p.fill('#fbEmail','q@h.vn'); await p.fill('#fbPass','quan123'); await p.click('#fbForm button'); await p.waitForTimeout(600); return p; }
const A=await mk(), B=await mk(); await B.evaluate(()=>enterSales('cs1')); const st=p=>p.evaluate(()=>[V.engine||'browser',$('#engTag').textContent]);
console.log('B trước',await st(B)); assert.equal((await st(B))[0],'browser');
await A.evaluate(()=>{ show('admin'); admTab='settings'; renderAdmin(); }); await A.fill('#sxKeyIn','test_key-123.ABC_def.x'); await A.click('#sxForm .pri'); await A.waitForTimeout(2200);
console.log('B sau',await st(B),'A',await st(A)); assert.deepEqual(await st(B),['soniox','SONIOX']); assert.equal((await st(A))[0],'soniox');
assert(!JSON.stringify(store.config.main).includes('test_key'));
await A.evaluate(()=>{ show('admin'); admTab='settings'; renderAdmin(); }); await A.click('[data-act=sxDel]'); await A.waitForTimeout(2200); console.log('B sau xóa',await st(B)); assert.equal((await st(B))[0],'browser');
console.log('ERR',errs); assert(!errs.length); await b.close(); })().catch(e=>{console.error('FAIL',e);process.exit(1);});
