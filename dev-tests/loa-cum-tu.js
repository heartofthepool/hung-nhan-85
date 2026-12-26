// In danh sách mọi cụm từ loa cần (theo menu mặc định) → dùng để thu loa.bin (dev-tests/lam-loa.py)
const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(),p=await b.newPage(); await p.addInitScript(()=>{window.FIREBASE_CONFIG=null;}); await p.goto('file://'+require('path').resolve(__dirname,'../index.html')); await p.waitForTimeout(300);
const L=await p.evaluate(()=>{ const K=new Set(), add=a=>[].concat(a).forEach(x=>{ if(x!=='.'&&x!==',') K.add(x); });
 ['đã bật loa','có đơn mới tôi sẽ đọc','đơn mới','sửa đơn','gọi thêm','đơn đoàn','người','mang đi','phần','thêm'].forEach(x=>add(x)); for(let n=1;n<100;n++) add(numVi(n)); for(let n=1;n<=40;n++) add('bàn '+numVi(n)); for(let n=5;n<=22;n++) add('lúc '+numVi(n)+' giờ'); for(let n=10;n<=100;n+=5) add((n===100?'100':numVi(n))+' nghìn');
 const bowls=S.menu.bowls.map(x=>x.short||autoShort(x.name)), paid=S.menu.toppings.filter(t=>+t.price>0&&!/^b/.test(t.id.slice(1))).map(t=>t.name);
 const names=[...new Set(bowls.concat(paid,['Cá','Cá rô','Cá thu','Cá bò']))];
 for(const nd of ['bún','bánh đa']) for(const n of names){ for(let q=1;q<=11;q++) add(sayLine({kind:'bowl',qty:q,noodle:nd,name:n,short:n,mods:[]})); }
 S.menu.drinks.forEach(d=>(d.vonly?[]:[null]).concat(d.variants||[]).forEach(v=>{ for(let q=1;q<=11;q++) add(sayLine({kind:'drink',itemId:d.id,name:d.name,variant:v,qty:q,mods:[]})); }));
 S.menu.toppings.forEach(t=>{ add(sayName(t.name)); for(const m of ['add','no','less','more','side','mix']) add(sayMod({t:m,name:t.name},{kind:'bowl'})); add(sayName('Thêm '+t.name)); });
 ['Đá','Nóng','Đường','Sữa'].forEach(n=>{ for(const m of ['add','no','less','more','mix']) add(sayMod({t:m,name:n},{kind:'drink'})); });
 return [...K]; }); require('fs').writeFileSync(process.argv[2]||'/tmp/tts/cum.json',JSON.stringify(L)); console.log(L.length,'cụm; vd:',L.slice(120,135),L.slice(-12)); await b.close(); })();
