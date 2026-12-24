# Dựng trang thử Soniox (thu-soniox.html) từ bộ hiểu đơn trong index.html — chạy lại sau mỗi lần sửa bộ hiểu đơn.
import os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
s=open(os.path.join(R,'index.html'),encoding='utf-8').read()
def cut(a,b):
    assert s.count(a)==1 and s.count(b)==1,(a,b); return s[s.index(a):s.index(b)]
core='\n'.join([cut('/* ---------------- utils','/* ---------------- cấu hình Firebase'),
  cut('/* ---------------- menu lookups','/* ---- sửa đơn ---- */'),
  cut('/* Trình duyệt hay nghe "thập cẩm"','var mutating=null;'),
  cut('/* ---------------- text helpers','/* ---------------- sound')])
t=open(os.path.join(R,'dev-tests','thu-soniox.src.html'),encoding='utf-8').read()
assert t.count('/*CORE*/')==1
open(os.path.join(R,'thu-soniox.html'),'w',encoding='utf-8').write(t.replace('/*CORE*/',core))
