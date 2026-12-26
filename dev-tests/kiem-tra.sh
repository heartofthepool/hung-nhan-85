#!/bin/bash
# Kiểm tra cú pháp + chạy test. Dùng: bash dev-tests/kiem-tra.sh [tên test ...]   (không ghi tên = chạy hết, khoảng 10 phút)
cd "$(dirname "$0")/.."
python3 -c "
import re;s=open('index.html',encoding='utf-8').read();open('/tmp/chk.js','w').write('\n'.join(re.findall(r'<script>(.*?)</script>',s,re.S)))"
node --check /tmp/chk.js || exit 1; echo "cú pháp OK"; bad=0
for t in ${@:-$(cd dev-tests; ls *.test.js | sed 's/\.test\.js//')}; do timeout 250 node dev-tests/$t.test.js >/tmp/t.log 2>&1 && echo "OK   $t" || { bad=1; echo "HỎNG $t"; tail -5 /tmp/t.log | cut -c1-300; }; done; exit $bad
