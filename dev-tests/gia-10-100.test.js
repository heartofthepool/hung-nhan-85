// Mọi mức giá 10k–100k (bước 5k và số lẻ) × mọi kiểu nói
const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(), p=await b.newPage(); await p.addInitScript(()=>{window.FIREBASE_CONFIG=null;}); await p.goto('file://'+require('path').resolve(__dirname,'../index.html')); await p.waitForTimeout(300);
const r=await p.evaluate(()=>{ const D=['','một','hai','ba','bốn','năm','sáu','bảy','tám','chín'], bad=[]; let n=0;
 const W=v=>{ if(v===100) return ['một trăm']; const t=v/10|0,u=v%10, h=t===1?'mười':D[t]+' mươi'; if(!u) return [h].concat(t>1?[D[t]+' chục']:['một chục']); if(u===5) return [h+' lăm',h+' nhăm'].concat(t>1?[D[t]+' lăm',D[t]+' nhăm']:[]); return [h+' '+(u===1&&t>1?'mốt':u===4&&t>1?'tư':D[u])]; };
 const T=(txt,v,q,extra)=>{ n++; const a=analyse(txt,'ptt'), l=a.r&&a.r.items[0]; if(!l||l.price!==v*1000||l.qty!==q||l.itemId!=='thapcam'||a.r.items.length!==(extra||1)||(a.miss||[]).length) bad.push(txt+' => '+(a.r?a.r.items.map(lineText).join(', '):a.kind)+' ?'+(a.miss||[])); };
 for(let v=10;v<=100;v++){ const S=[v+'k',v+'K.',v+' k',v+' ca',v+'ca',v+'.000',v+'.000đ',v+' nghìn',v+' ngàn đồng']; W(v).forEach(w=>S.push(w+' k',w+' ca',w+' nghìn',w+' ngàn')); if(v%5===0&&v>=15){ S.push(''+v); W(v).forEach(w=>S.push(w)); } if(v===100) S.push('trăm nghìn','trăm k');
  S.forEach(x=>{ T('một bát bún thập cẩm '+x,v,1); T('hai thập cẩm '+x+' không hành',v,2); T('ba bún thập cẩm '+x+', một lon pepsi',v,3,2); T('một thập cẩm '+x+' bàn 5',v,1); }); }
 return [n,bad]; });
console.log('đã thử',r[0],'câu, sai',r[1].length); r[1].slice(0,40).forEach(x=>console.log(' ',x)); await b.close(); process.exit(r[1].length?1:0); })();
