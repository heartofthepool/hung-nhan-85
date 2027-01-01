// tinyASR trong app chính: luồng nghe thật + gói tiếng Việt thật, giọng máy đọc phát vào mic giả (dev-tests/am/*.ogg)
const { chromium } = require('playwright'); const assert=require('assert'), http=require('http'), fs=require('fs'), path=require('path');
const root=path.resolve(__dirname,'..'); let cham=0, chan=false, dem={};
const srv=http.createServer((q,r)=>{ const u=q.url.split('?')[0]; dem[u]=(dem[u]||0)+1; if(chan&&u.startsWith('/tinyasr/vi')){ r.writeHead(500); return r.end(); }
  fs.readFile(root+(u==='/'?'/index.html':u),(e,d)=>{ if(e){ r.writeHead(404); return r.end(); } setTimeout(()=>{ r.writeHead(200,{'content-type':u==='/'?'text/html':u.endsWith('.js')?'text/javascript':'application/octet-stream','content-length':d.length}); r.end(d); },u.includes('vi.tzf')?cham:0); }); });
(async()=>{ await new Promise(k=>srv.listen(0,k)); const url='http://localhost:'+srv.address().port+'/', b=await chromium.launch(), errs=[], c=await b.newContext({viewport:{width:430,height:932}});
await c.addInitScript(()=>{ window.FIREBASE_CONFIG=null; window.SRN=0; window.webkitSpeechRecognition=window.SpeechRecognition=function(){ this.start=()=>{ SRN++; const r=[{transcript:'một cá thu'}]; r.isFinal=true; setTimeout(()=>this.onresult({results:[r]}),100); }; this.stop=()=>{}; };
  navigator.mediaDevices.getUserMedia=async()=>{ const A=window.MIC=new AudioContext(); window.OUT=A.createMediaStreamDestination(); return OUT.stream; };
  window.noi=async f=>{ const d=await MIC.decodeAudioData(await (await fetch('dev-tests/am/'+f+'.ogg')).arrayBuffer()), s=MIC.createBufferSource(); s.buffer=d; s.connect(OUT); return new Promise(k=>{ s.onended=k; s.start(); }); }; });
const mo=async()=>{ const p=await c.newPage(); p.on('pageerror',e=>errs.push(e.message)); await p.goto(url); await p.waitForTimeout(300); return p; };
const tag=p=>p.textContent('#engTag'), ords=p=>p.evaluate(()=>S.orders.map(o=>o.lines.map(lineText).join(', ')+' @'+o.eng));
const giu=async(p,f)=>{ const r=await (await p.$('#ptt')).boundingBox(); await p.mouse.move(r.x+30,r.y+30); await p.mouse.down(); await p.waitForTimeout(500); let live=''; if(f){ await p.evaluate(f=>noi(f),f); live=await p.textContent('#ovLive'); } await p.mouse.up(); return live; };
const cho=(p,n)=>p.waitForFunction(n=>S.orders.length>=n,n,{timeout:30000});
let p=await mo(); assert.equal(await p.evaluate(()=>voiceEngine()),'browser'); assert(!Object.keys(dem).some(u=>u.startsWith('/tinyasr'))); console.log('mặc định không đổi, không tải gì');
// chọn trong Quản trị, máy tự tải lại; đang tải thì tạm dùng bộ của trình duyệt
cham=3000; await p.evaluate(()=>{ show('admin'); admTab='settings'; renderAdmin(); }); await p.selectOption('#engSel','tiny'); await p.waitForTimeout(1900); await p.evaluate(()=>enterSales('cs1')); await p.waitForTimeout(300);
console.log('đang tải:',await tag(p)); assert(/^TẠM: WEB · TẢI \d+%$/.test(await tag(p))); await giu(p); await cho(p,1); assert.equal((await ords(p))[0],'1 Cá thu (bún) @trình duyệt');
await p.waitForFunction(()=>TA.ready,null,{timeout:60000}); await p.waitForTimeout(200); assert.equal(await tag(p),'TINYASR'); assert(await p.evaluate(()=>$('#engTag').classList.contains('ta')));
await p.evaluate(()=>{ S.orders=[]; renderSales(); SRN=0; }); await giu(p); await p.waitForTimeout(1500); // lần đầu mở mic
const song=await giu(p,'c4'); await cho(p,1); console.log('trực tiếp:',song,'| chốt:',await ords(p),await p.evaluate(()=>TA.lastMs+'ms')); assert(song.length>6); assert.equal((await ords(p))[0],'6 Cá thu (bún), 4 Cá thu (bánh đa) @tinyASR'); assert.equal(await p.evaluate(()=>SRN),0);
await p.evaluate(()=>toggleExpand(S.orders[0].id)); await p.waitForTimeout(400); assert.equal(await p.textContent('.engtag.in.ta'),'TINYASR'); await p.screenshot({path:'/tmp/ta1.png'});
// rảnh tay: gọi "bắp ơi"
await p.evaluate(()=>V.wake(true)); await p.waitForTimeout(1200); const wk=await p.evaluate(()=>SHOP.k); if(wk==='bapbom'){ await p.evaluate(()=>noi('c2')); await cho(p,2); console.log('rảnh tay:',(await ords(p))[1]); assert((await ords(p))[1].includes('Thập cẩm (bún) [không hành]')&&(await ords(p))[1].endsWith('@tinyASR')); } await p.evaluate(()=>V.wake(false));
await p.evaluate(()=>{ show('admin'); admTab='settings'; renderAdmin(); }); await p.evaluate(()=>$('#engSel').scrollIntoView({block:'center'})); await p.screenshot({path:'/tmp/ta2.png'});
// luồng nghe chết giữa chừng: báo nói lại, tự nạp lại
await p.evaluate(()=>{ enterSales('cs1'); TA.w.onerror({message:'hết bộ nhớ'}); }); assert((await tag(p)).startsWith('TẠM: WEB')); await p.evaluate(()=>{ TA.tryAt=0; }); await p.waitForFunction(()=>TA.ready,null,{timeout:60000}); console.log('nạp lại được');
// mở lần sau: lấy trong kho, không tải lại
await p.close(); const n0=dem['/tinyasr/vi.tzf.gz']; p=await mo(); await p.evaluate(()=>enterSales('cs1')); await p.waitForFunction(()=>TA.ready,null,{timeout:60000}); assert.equal(dem['/tinyasr/vi.tzf.gz'],n0); assert.equal(n0,1); console.log('lần sau không tải lại');
// sửa từ nghe lệch, và chỗ không được sửa
const fx=await p.evaluate(()=>['Hai bốn cá thu, hay cam ép','bàn số hai bốn cá thu','Một bánh đà cà rô thêm rồi sụn','bốn bún cá rô','thêm trà lăng một trà tắc','Bà bánh đa',SHOP.k==='bapbom'?'bờ mời một trà đá':'bết ơi một trà đá'].map(taFix)); console.log(fx);
assert.deepEqual(fx,['hai bún cá thu hai cam ép','bàn số hai bốn cá thu','một bánh đa cá rô thêm dồi sụn','bốn bún cá rô','thêm chả lăng một trà tắc','ba bánh đa',wk==='bapbom'?'bờm ơi một trà đá':'bếp ơi một trà đá']); await p.close();
// không tải được gói: vẫn bán hàng bằng bộ tạm; máy cũ: lựa chọn bị khóa, về tự động
const c2=await b.newContext(); await c2.addInitScript(()=>{ window.FIREBASE_CONFIG=null; window.webkitSpeechRecognition=function(){}; }); chan=true; cham=0; const e=await c2.newPage(); await e.goto(url); await e.evaluate(()=>{ S.settings.voiceEngine='tiny'; DB.save(); }); await e.reload(); await e.waitForTimeout(1500); console.log('tải hỏng:',await tag(e)); assert.equal(await tag(e),'TẠM: WEB');
await c2.addInitScript(()=>{ delete window.DecompressionStream; }); await e.reload(); await e.waitForTimeout(400); assert.equal(await e.evaluate(()=>voiceEngine()+TA.ok),'browserfalse'); await e.evaluate(()=>{ show('admin'); admTab='settings'; renderAdmin(); }); assert(await e.evaluate(()=>$('#engSel option[value=tiny]').disabled)); console.log('máy cũ: khóa lựa chọn');
console.log('ERR',errs); assert(!errs.length); await b.close(); srv.close(); })().catch(e=>{ console.error('FAIL',e); process.exit(1); });
