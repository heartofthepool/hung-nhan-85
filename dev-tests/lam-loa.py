# Tạo loa.bin (giọng đọc của nút loa) từ danh sách cụm:
#   node dev-tests/loa-cum-tu.js cum.json
#   python lam-loa.py TTS cum.json loa.bin 0/2 &  python lam-loa.py TTS cum.json loa.bin 1/2   (thu song song)
#   python lam-loa.py TTS cum.json loa.bin pack
# Cần: pip sherpa-onnx==1.13.8 numpy, ffmpeg; thư mục TTS có giọng sherpa-onnx-supertonic-3-tts-int8 (OpenRAIL-M) và bộ nghe
# sherpa-onnx-zipformer-vi-int8 (GitHub k2-fsa/sherpa-onnx, releases tts-models / asr-models). Mỗi cụm đọc vài lần, bộ nghe tự chấm, giữ bản rõ nhất.
import sys,json,struct,subprocess,unicodedata,re,glob
import numpy as np, sherpa_onnx as so
from concurrent.futures import ThreadPoolExecutor
D,kf,out,part=sys.argv[1:5]; keys=json.load(open(kf)); SR=44100; VOICE=0
def trim(x):
    w=int(SR*.01); e=np.sqrt(np.convolve(x**2,np.ones(w)/w,'same')); i=np.where(e>e.max()*.012)[0]
    a,b=max(0,i[0]-int(.03*SR)),min(len(x),i[-1]+int(.05*SR)); y=x[a:b].copy(); n=int(.008*SR); y[:n]*=np.linspace(0,1,n); m=int(.03*SR); y[-m:]*=np.linspace(1,0,m); return y
def ph(t): # gộp âm miền Bắc đọc giống nhau + chỗ bộ nghe hay hụt
    t=re.sub(r'\btr','ch',t); t=re.sub(r'\b(r|gi)(?=[^ ])','d',t); t=re.sub(r'\bs','x',t); return t.replace('thập cẩm','thập').replace('thập cầm','thập').replace('lonco','lon cô ca')
def dist(a,b):
    a,b=ph(a).replace(' ',''),ph(b).replace(' ',''); d=list(range(len(b)+1))
    for i,c in enumerate(a,1):
        q=d[:]; d[0]=i
        for j,e in enumerate(b,1): d[j]=min(q[j]+1,d[j-1]+1,q[j-1]+(c!=e))
    return d[-1]/max(1,len(a))
def loud(x): # cắt tiếng ù thấp (loa iPad không phát được), làm rõ phụ âm, nén, nâng to, chặn đỉnh
    p=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af','highpass=f=150,equalizer=f=3200:t=q:w=1.2:g=4,acompressor=threshold=-28dB:ratio=4:attack=5:release=80:makeup=4','-f','f32le','-'],input=x.astype('<f4').tobytes(),capture_output=True,check=True); y=np.frombuffer(p.stdout,'<f4').copy()
    act=y[abs(y)>.02*abs(y).max()]; y*=10**(-11/20)/np.sqrt((act**2).mean()); return np.tanh(y*1.1)*.96
if part!='pack':
    a_,b_=map(int,part.split('/')); keys=keys[a_::b_]; f=lambda x:glob.glob(D+'/sherpa-onnx-zipformer-vi-int8-2025-04-20/*'+x+'*.onnx')[0]; S=glob.glob(D+'/sherpa-onnx-supertonic-3*/')[0]
    R=so.OfflineRecognizer.from_transducer(encoder=f('encoder'),decoder=f('decoder'),joiner=f('joiner'),tokens=D+'/sherpa-onnx-zipformer-vi-int8-2025-04-20/tokens.txt',num_threads=1)
    T=so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=so.OfflineTtsSupertonicModelConfig(*[S+z for z in ('duration_predictor.int8.onnx','text_encoder.int8.onnx','vector_estimator.int8.onnx','vocoder.int8.onnx','tts.json','unicode_indexer.bin','voice.bin')]),num_threads=1)))
    def gen(t,speed):
        c=so.GenerationConfig(); c.sid=VOICE; c.num_steps=8; c.speed=speed; c.extra={'lang':'vi'}; return trim(np.array(T.generate(t,c).samples,np.float32))
    def hear(x):
        p=np.zeros(int(SR*.35),np.float32); s=R.create_stream(); s.accept_waveform(SR,np.concatenate([p,x*.8/max(1e-3,abs(x).max()),p])); R.decode_stream(s); return unicodedata.normalize('NFC',s.result.text.lower().strip())
    best={}; info=[]
    for n,k in enumerate(keys):
        t=k.replace('100 nghìn','một trăm nghìn'); t=t[0].upper()+t[1:]; c=None
        for i,(tx,sp) in enumerate([(t+'.',1.05),(t+'.',.97),(t+'!',1.05),(t+',',1.0),(t+'.',.9)]):
            x=gen(tx,sp); h=hear(x); d=dist(t.lower(),h)
            if c is None or d<c[0]-1e-6: c=(d,x,h)
            if c[0]<=.1: break
        best[str(n)]=c[1]; info.append((round(c[0],2),k,c[2]))
        if n%100==0: print(n,flush=True)
    np.savez('%s.%d.npz'%(out,a_),**best); json.dump(info,open('%s.%d.json'%(out,a_),'w'),ensure_ascii=False); sys.exit()
best={}; info=[]
for g in glob.glob(out+'.*.npz'):
    z=np.load(g); I=json.load(open(g[:-3]+'json')); info+=I
    for i,e in enumerate(I): best[e[1]]=z[str(i)]
def enc(k):
    y=loud(best[k]); return k,len(y)/SR,subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-ar','24000','-c:a','libmp3lame','-b:a','40k','-f','mp3','-'],input=y.astype('<f4').tobytes(),capture_output=True,check=True).stdout
ix={}; blob=b''; dur=0
with ThreadPoolExecutor(2) as ex:
    for k,d,b in ex.map(enc,keys): ix[k]=[len(blob),len(b)]; blob+=b; dur+=d
j=json.dumps(ix,ensure_ascii=False,separators=(',',':')).encode(); open(out,'wb').write(struct.pack('<I',len(j))+j+blob)
info.sort(reverse=True); print('giây',round(dur),'MB',round((len(j)+len(blob))/1e6,2),'| lệch >0.3:',[tuple(e) for e in info if e[0]>.3])
