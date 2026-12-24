// "bún thập cẩm 40k": ghi sau tên món, thanh toán đúng 40k; sửa giá bằng giọng nói
const { chromium } = require('playwright'); const assert=require('assert');
(async()=>{ const b=await chromium.launch(), p=await b.newPage({viewport:{width:430,height:932}}), errs=[]; p.on('pageerror',e=>errs.push(e.message)); await p.addInitScript(()=>{window.FIREBASE_CONFIG=null;});
await p.goto('file://'+require('path').resolve(__dirname,'../index.html')); await p.waitForTimeout(300); await p.evaluate(()=>{ enterSales('cs1'); S.orders=[]; });
const st=()=>p.evaluate(()=>S.orders.map(o=>[o.lines.map(lineText).join(', '),orderTotal(o)]));
await p.evaluate(()=>handleUtterance('Một bát bún thập cẩm 40k không hành','ptt')); await p.evaluate(()=>handleUtterance('hai bún cá rô bốn mươi ca, một lon pepsi','ptt'));
assert.deepEqual(await st(),[['1 Thập cẩm 40k (bún) [không hành]',40000],['2 Cá rô 40k (bún), 1 Pepsi',95000]]);
await p.evaluate(()=>{ editByText(S.orders[0].id,['sửa thành 50k']); editByText(S.orders[1].id,['cá rô 45k']); }); console.log(await st()); assert.deepEqual((await st()).map(x=>x[1]),[50000,105000]);
await p.evaluate(()=>editByText(S.orders[1].id,['thêm một cá thu 60k'])); assert.equal((await st())[1][1],165000);
await p.evaluate(()=>{ S.orders[1].status='served'; renderSales(); }); await p.waitForTimeout(500); await p.screenshot({path:'/tmp/gia.png'}); assert((await p.textContent('#rActive')).includes('Cá rô 45k')&&(await p.textContent('#rActive')).includes('165.000đ'));
console.log('ERR',errs); assert(!errs.length); await b.close(); })().catch(e=>{console.error('FAIL',e);process.exit(1);});
