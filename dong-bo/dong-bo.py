#!/usr/bin/env python3
"""Chép engine từ repo bapbom sang Hùng Nhàn 85, giữ nguyên menu/topping/logo/Firebase của Hùng Nhàn.
   python3 dong-bo/dong-bo.py [đường dẫn repo bapbom, mặc định ../bapbom]
   Thay khối <QUAN> bằng dong-bo/quan.js, thay logo, đổi tên hiển thị. Chữ nào của Bắp Bờm còn sót thì dừng, không ghi file."""
import sys,re,os,shutil
H=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); B=sys.argv[1] if len(sys.argv)>1 else os.path.join(H,'..','bapbom')
s=open(B+'/index.html',encoding='utf-8').read(); rd=lambda f:open(H+'/dong-bo/'+f,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:100]); s=s.replace(a,b)
i=s.index('/*<QUAN>'); z='/*</QUAN>*/'; j=s.index(z)+len(z); assert s.count(z)==1
s=s[:i]+'@@QUAN@@'+s[j:]
R('<img class="logo-img" src="logo.png?v=2" alt="">','@@LOGO@@')
R('.logo-card{background:#fff;overflow:hidden}','')
R('<title>Bắp Bờm · ','<title>Hùng Nhàn 85 · '); R('logo.png?v=2','logo.png?v=1',s.count('logo.png?v=2')); R('favicon.png?v=2','favicon.png?v=1'); R('icon-180.png?v=2','icon-180.png?v=1')
s=re.sub(r"(var APP_VER='[^']*) · Bắp Bờm'",r"\1 · Hùng Nhàn 85'",s)
s=s.replace('Bắp Bờm','Hùng Nhàn 85').replace('"Bắp ơi','"Bếp ơi').replace('"Bờm ơi','"Chị Nghĩa ơi')
s=s.replace('… bắp ơi A … bờm ơi B','… bếp ơi A … ơi bếp B').replace('["bắp ơi A …","bờm ơi B"]','["bếp ơi A …","ơi bếp B"]').replace('"bắp hai bánh đa…", "bờm cho một cá thu"','"bếp hai bánh đa…"').replace('khóa bapbom_cc','khóa hn85_cc').replace('   bapbom — web app','   Hùng Nhàn 85 — web app')
m=re.findall(r'.{40}(?:bapbom|[bB]ắp|[bB]ờm).{20}',s); assert not m,m
R('@@QUAN@@',rd('quan.js').strip()); R('@@LOGO@@',rd('logo.svg').strip())
open(H+'/index.html','w',encoding='utf-8').write(s)
for f in ('qrcode.js','vosk.js'): shutil.copyfile(B+'/'+f,H+'/'+f)
for d in ('tinyasr','dev-tests/am'): shutil.copytree(B+'/'+d,H+'/'+d,dirs_exist_ok=True)   # bộ nghe tinyASR + tiếng mẫu cho test
# bộ test dùng chung; các test theo menu/từ gọi riêng của Bắp Bờm thì bỏ
SKIP={'nguyen-van.test.js','gia-tren-the.test.js','loa.test.js','loa-thu-san.test.js','nghe-nham.test.js','ranh-tay.test.js','khoa-don.test.js','don-doi.test.js'}
for f in sorted(os.listdir(B+'/dev-tests')):
    if f in SKIP or not re.search(r'\.(js|py)$',f): continue
    t=open(B+'/dev-tests/'+f,encoding='utf-8').read(); t=t.replace('bapbom_','hn85_')
    t=t.replace("'Nguyễn Thị Lan Anh'","'Chủ quán'")   # Hùng Nhàn chưa khai tên chủ quán
    if 'huong-dan' in f: t=t.replace('Bắp Bờm','Hùng Nhàn 85').replace('“Bờm ơi','“Chị Nghĩa ơi').replace('“Bắp ơi','“Bếp ơi').replace('một trà ổi hồng','một nước lọc')
    open(H+'/dev-tests/'+f,'w',encoding='utf-8').write(t)
print('Đã chép engine:',re.search(r"APP_VER='([^']+)'",s).group(1))
