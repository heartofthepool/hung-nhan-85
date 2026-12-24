// Trang thử Soniox với máy chủ giả lập
const { chromium } = require('playwright'); const assert=require('assert');
(async()=>{ const b=await chromium.launch({args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']}); const errs=[];
const c=await b.newContext({viewport:{width:430,height:932}}); const p=await c.newPage(); p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ window.WS=[]; window.MODE='ok'; window.WebSocket=function(u,pr){ const s=this; s.u=u; s.pr=pr; s.sent=[]; WS.push(s);
 const say=o=>s.onmessage({data:JSON.stringify(o)}); s.close=()=>{};
 s.send=d=>{ s.sent.push(d); if(MODE==='401'&&s.sent.length===1) setTimeout(()=>say({tokens:[],error_code:401,error_message:'x'}),20);
  if(MODE==='ok'&&d===''){ setTimeout(()=>say({tokens:[{text:'Hai bún',is_final:true,confidence:.98},{text:' cá rô',is_final:true,confidence:.5},{text:' không',is_final:false,confidence:.9}]}),40); setTimeout(()=>say({tokens:[{text:' không hành,',is_final:true,confidence:.9},{text:' một trà tắc.',is_final:true,confidence:.9},{text:'<fin>',is_final:true}]}),80); setTimeout(()=>say({tokens:[],finished:true}),120); } };
 setTimeout(()=>s.onopen(),300); }; });
await p.goto('file://'+require('path').resolve(__dirname,'../thu-soniox.html'));
assert(await p.isDisabled('#ptt')); await p.fill('#key','abc'); await p.click('#kf .pri'); assert(await p.isDisabled('#ptt')); await p.fill('#key','testkey_1234567890'.replace(/_/g,'-')); await p.click('#kf .pri'); assert(!(await p.isDisabled('#ptt')));
const hold=async ms=>{ const r=await (await p.$('#ptt')).boundingBox(); await p.mouse.move(r.x+50,r.y+50); await p.mouse.down(); await p.waitForTimeout(ms); await p.mouse.up(); };
await hold(1200); await p.waitForSelector('.lines',{timeout:4000});
const w=await p.evaluate(()=>{ const s=WS[0], cfg=JSON.parse(s.sent[0]); return {u:s.u,pr:s.pr[0],cfg:{...cfg,context:undefined},terms:cfg.context.terms.length,len:JSON.stringify(cfg.context).length,bin:s.sent.slice(1,-1).every(x=>x instanceof ArrayBuffer),sec:s.sent.slice(1,-1).reduce((a,x)=>a+x.byteLength/2,0)/cfg.sample_rate,last:s.sent[s.sent.length-1]}; }); console.log(w);
assert(w.bin&&w.last===''&&w.sec>1);
const L=await p.evaluate(()=>document.querySelector('.lines').innerText); console.log(L); assert.equal(L,'2 Cá rô (bún) [không hành]\n1 Trà tắc');
await p.click('.v.ok'); assert.equal(await p.textContent('#pc'),'100%'); await hold(100); await p.waitForTimeout(1200); await p.screenshot({path:'/tmp/sx.png'}); console.log('kết quả sau bấm nhanh:',await p.evaluate(()=>res.length), 'cỡ wav',await p.evaluate(()=>{ return WS.length; }));
await p.evaluate(()=>MODE='401'); await hold(600); await p.waitForTimeout(700); console.log(await p.textContent('#live')); assert((await p.textContent('#live')).includes('401')); assert(await p.evaluate(()=>cur===null));
console.log('ERR',errs); assert(!errs.length); await b.close(); })().catch(e=>{console.error('FAIL',e);process.exit(1);});
