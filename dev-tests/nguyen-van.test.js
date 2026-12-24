// Nghe đủ chữ: nguyên văn, nói tiếp, bản nháp→bản chốt, phiên nghe bị ngắt, chữ về trễ sau khi thả nút
const { chromium } = require('playwright'); const assert=require('assert');
(async () => { const b=await chromium.launch(); const errs=[];
async function mk(){ const p=await b.newPage({viewport:{width:1024,height:768}}); p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{ window.FIREBASE_CONFIG=null; window.SpeechRecognition=window.webkitSpeechRecognition=function(){ window.R=this; this.start=()=>{}; this.stop=()=>{ setTimeout(()=>this.onend&&this.onend(),10); }; };
  window.say=(...segs)=>{ const rs=segs.map(([t,f])=>{ const r=[{transcript:t}]; r.isFinal=!!f; return r; }); R.onresult({results:rs}); }; });
 await p.goto('file://'+require('path').resolve(__dirname,'../index.html')); await p.waitForTimeout(300);
 await p.evaluate(()=>{ enterSales('cs1'); S.orders=[]; V.wantWake=true; V.start(); }); return p; }
const ords=p=>p.evaluate(()=>S.orders.map(o=>o.lines.map(lineText).join(', ')+(o.miss?' ?'+o.miss.join(', '):'')));
const W=p=>p.waitForTimeout(1700);
async function T(name,fn,exp){ const p=await mk(); const extra=await fn(p); const o=await ords(p); console.log(name,'=>',o,extra||''); assert.deepStrictEqual(o,exp,name); await p.close(); }
await T('nói tiếp sau khi ngừng',async p=>{ await p.evaluate(()=>say(['bếp ơi hai cá rô'])); await W(p); await p.evaluate(()=>say(['bếp ơi hai cá rô không hành',1])); await W(p); },['2 Cá rô (bún) [không hành]']);
await T('bản chốt khác bản nháp',async p=>{ await p.evaluate(()=>say(['bếp ơi hai cá rô'])); await W(p); await p.evaluate(()=>say(['bếp ơi ba cá rô',1])); await W(p); },['3 Cá rô (bún)']);
await T('bản chốt giống bản nháp (về trễ 6s)',async p=>{ await p.evaluate(()=>say(['bếp ơi hai cá rô'])); await p.waitForTimeout(6500); await p.evaluate(()=>say(['Bếp ơi hai cá rô',1])); await W(p); },['2 Cá rô (bún)']);
await T('hai đơn trong một đoạn',async p=>{ await p.evaluate(()=>say(['bếp ơi hai cá rô'])); await W(p); await p.evaluate(()=>say(['bếp ơi hai cá rô bếp ơi một cá thu'])); await W(p); await p.evaluate(()=>say(['bếp ơi hai cá rô bếp ơi một cá thu không hành',1])); await W(p); },['2 Cá rô (bún)','1 Cá thu (bún) [không hành]']);
await T('hai đơn liên tiếp, đoạn riêng',async p=>{ await p.evaluate(()=>say(['bếp ơi hai cá rô',1])); await W(p); await p.evaluate(()=>say(['bếp ơi hai cá rô',1],['bếp ơi một cá thu',1])); await W(p); },['2 Cá rô (bún)','1 Cá thu (bún)']);
await T('đơn đã Xong thì không bị ghi đè',async p=>{ await p.evaluate(()=>say(['bếp ơi hai cá rô'])); await W(p); await p.evaluate(()=>{ S.orders[0].status='served'; say(['bếp ơi hai cá rô không hành',1]); }); await W(p); return p.evaluate(()=>$('#heardRes').textContent); },['2 Cá rô (bún)']);
await T('từ lạ không bị nuốt',async p=>{ await p.evaluate(()=>say(['Bếp ơi hai cá rô một cá lóc nướng',1])); await W(p); await p.screenshot({path:'/tmp/nv.png'}); return p.evaluate(()=>document.querySelector('#colL .said').innerHTML); },['2 Cá rô (bún) ?cá lóc nướng']);
await T('hiện nguyên văn, không sửa chữ',async p=>{ await p.evaluate(()=>say(['Bếp ơi một bún 10 cẩm',1])); await W(p); const t=await p.evaluate(()=>$('#heardText').textContent); assert(t.includes('Bếp ơi một bún 10 cẩm'),t); return t; },['1 Thập cẩm (bún)']);
await T('giữ nút: chữ về trễ',async p=>{ await p.evaluate(()=>{ V.pttStart(c=>handleUtterance(c,'ptt')); say(['hai cá rô']); V.pttEnd(); setTimeout(()=>say(['hai cá rô chả tròn']),800); setTimeout(()=>say(['hai cá rô chả tròn không hành',1]),1500); }); await p.waitForTimeout(3300); },['2 Cá rô (bún) [+ chả tròn, không hành]']);
await T('giữ nút: phiên nghe bị ngắt giữa chừng',async p=>{ await p.evaluate(()=>{ V.pttStart(c=>handleUtterance(c,'ptt')); say(['hai cá rô',1]); R.onend(); say(['một coca',1]); V.pttEnd(); }); await p.waitForTimeout(1200); },['2 Cá rô (bún), 1 Coca']);
await T('nghe liên tục: phiên bị ngắt trước khi chốt',async p=>{ await p.evaluate(()=>{ say(['bếp ơi hai cá rô']); R.onend(); }); await W(p); },['2 Cá rô (bún)']);
{ const p=await mk(); await p.evaluate(()=>{ overlay(true,'ĐANG NGHE'); liveText('bếp ơi cho anh hai bát bún cá rô chả tròn không hành nhiều rau và một bát bánh đa cá thu ít bún thêm chả dài với hai lon coca một trà tắc mang đi cho bàn số mười hai nhé em ơi'); }); await p.waitForTimeout(400); await p.screenshot({path:'/tmp/nv2.png'}); }
console.log('ERR',errs); assert.equal(errs.length,0); await b.close(); })().catch(e=>{ console.error('FAIL',e.message); process.exit(1); });
