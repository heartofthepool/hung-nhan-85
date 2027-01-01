/* Luồng phụ chạy tinyasr (WebAssembly, một luồng). Nhận:
   {t:'init',ctx}            tải + nạp, trả {t:'tai',pct} … {t:'san',ms}
   {t:'ctx',ctx}             đổi từ gợi ý (sau khi sửa menu)
   {t:'bat',id} {t:'am',id,x:Int16Array,live} {t:'het',id}   một câu nói; trả {t:'tam',id,tx} lúc đang nói, {t:'xong',id,tx,ms} khi chốt
   {t:'bo',id}               bỏ câu. Lỗi: {t:'loi',id,loi} */
'use strict';
var KHO='tinyasr-1', x=null, M=0, MEM, ctx='', S=0, cur=null;
var mem=function(){ return new Uint8Array(MEM.buffer); };
function str(p){ if(!p) return ''; var m=mem(), e=p; while(m[e]) e++; return new TextDecoder().decode(m.slice(p,e)); }
function put(b){ var p=x.tinyasr_alloc(b.length); mem().set(b,p); return [p,b.length]; }
function cstr(s){ return put(new TextEncoder().encode(s+'\0')); }
function free(a){ x.tinyasr_dealloc(a[0],a[1]); }
function pcm(a,f){ var n=a.length*4, p=x.tinyasr_alloc(n); new Float32Array(MEM.buffer,p,a.length).set(a); try{ return f(p); } finally{ x.tinyasr_dealloc(p,n); } }
/* hai app của hai quán cùng địa chỉ github.io nên dùng chung kho: mỗi máy chỉ tải một lần */
async function lay(ten,tien){
  var key=self.location.origin+'/'+KHO+'/'+ten, c=null, r=null; try{ c=await caches.open(KHO); r=await c.match(key); }catch(e){}
  if(!r){ var q=await fetch(ten); if(!q.ok) throw new Error('Không tải được '+ten+' ('+q.status+')');
    var tot=+q.headers.get('content-length')||0, rd=q.body.getReader(), a=[], n=0; for(;;){ var s=await rd.read(); if(s.done) break; a.push(s.value); n+=s.value.length; tien(n,tot); }
    var bl=new Blob(a); if(c) try{ await c.put(key,new Response(bl)); }catch(e){} r=new Response(bl); }
  return new Uint8Array(await r.arrayBuffer());
}
async function bung(b){ if(b[0]!==31||b[1]!==139) return b; return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); }
function tao(fn){ var l=cstr('vi'), er=x.tinyasr_alloc(512); mem()[er]=0; var p=fn(l[0],er), e=str(er); free(l); x.tinyasr_dealloc(er,512); if(!p) throw new Error(e||'không mở được bộ nghe'); return p; }
function goiY(f,p){ if(!ctx) return; var c=cstr(ctx); f(p,c[0],0,0,1.5); free(c); }
function noi(w){ return w.map(function(z){ return (z.join?'':' ')+z.text; }).join('').replace(/\s+/g,' ').trim(); }
function dongS(){ if(S){ x.tinyasr_session_free(S); S=0; } }
function moS(){ dongS(); S=tao(function(l,er){ return x.tinyasr_session_new(M,l,x.tinyasr_clock(),1,0,er,512); }); goiY(x.tinyasr_session_set_context,S); }
/* chốt: nghe lại cả câu một lượt, kỹ hơn lúc nghe trực tiếp; đệm im lặng hai đầu, kéo to tiếng nhỏ */
function chot(a){
  var n=0, pk=0, i, j; a.forEach(function(b){ n+=b.length; }); var y=new Float32Array(6400+n+9600), o=6400; for(i=0;i<a.length;i++){ for(j=0;j<a[i].length;j++){ var v=a[i][j]/32768; y[o++]=v; if(v<0) v=-v; if(v>pk) pk=v; } }
  var g=pk>0?Math.min(6,.6/pk):1; if(g>1) for(i=0;i<y.length;i++) y[i]*=g;
  var f=tao(function(l,er){ return x.tinyasr_file_new(M,l,4,er,512); }), w=[], rut=function(){ for(var r;(r=x.tinyasr_file_next(f));) w=w.concat(JSON.parse(str(r))); };
  try{ goiY(x.tinyasr_file_set_context,f); pcm(y,function(p){ x.tinyasr_file_push(f,p,y.length); }); rut(); x.tinyasr_file_finish(f); rut(); } finally{ x.tinyasr_file_free(f); } return noi(w);
}
async function init(m){
  var t0=performance.now(), part={}, tien=function(k,w){ return function(n,tot){ part[k]=(tot?n/tot:0)*w; var s=0; for(var q in part) s+=part[q]; postMessage({t:'tai',pct:Math.min(99,Math.round(s))}); }; };
  ctx=m.ctx||''; var wasm=null; try{ var b=await lay('tinyasr-relaxed.wasm',tien('w',3)); if(WebAssembly.validate(b)) wasm=b; }catch(e){} if(!wasm) wasm=await lay('tinyasr.wasm',tien('w',3));
  var vad=await bung(await lay('silero_vad.onnx.gz',tien('v',5))), md=await bung(await lay('vi.tzf.gz',tien('m',92)));
  x=(await WebAssembly.instantiate(wasm,{env:{now:function(){ return performance.now()/1000; }}})).instance.exports; MEM=x.memory;
  var A=put(md), B=put(vad), er=x.tinyasr_alloc(256); mem()[er]=0; M=x.tinyasr_load(A[0],A[1],B[0],B[1],er,256); var e=str(er); free(A); free(B); x.tinyasr_dealloc(er,256); if(!M) throw new Error(e||'không nạp được gói tiếng Việt');
  chot([new Int16Array(8000)]);   // chạy khởi động, câu đầu khỏi chậm
  postMessage({t:'san',ms:Math.round(performance.now()-t0)});
}
onmessage=async function(ev){ var m=ev.data;
  try{
    if(m.t==='init') await init(m);
    else if(m.t==='ctx') ctx=m.ctx||'';
    else if(m.t==='bat'){ cur={id:m.id,a:[],tx:'',op:''}; moS(); }
    else if(!cur||m.id!==cur.id) return;
    else if(m.t==='bo'){ cur=null; dongS(); }
    else if(m.t==='am'){ cur.a.push(m.x);
      if(m.live&&S){ var f=new Float32Array(m.x.length); for(var i=0;i<f.length;i++) f[i]=m.x[i]/32768; var E=JSON.parse(pcm(f,function(p){ return str(x.tinyasr_session_push(S,p,f.length)); })||'[]');
        E.forEach(function(e){ if(e.type==='commit'){ cur.tx=(cur.tx+' '+noi(e.words)).trim(); cur.op=''; } else if(e.type==='partial') cur.op=noi((e.open||[]).concat(e.tail||[])); }); }
      postMessage({t:'tam',id:m.id,tx:(cur.tx+' '+cur.op).trim()}); }
    else if(m.t==='het'){ var c=cur, t0=performance.now(); cur=null; dongS(); var tx=chot(c.a); postMessage({t:'xong',id:m.id,tx:tx,ms:Math.round(performance.now()-t0)}); }
  }catch(e){ postMessage({t:'loi',id:m.id,loi:String(e&&e.message||e)}); } };
