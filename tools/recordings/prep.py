# Turns the FreePats "FSBS Electric Guitar Direct" recordings into the page's sound files: trims, takes out the recorded
# guitar's own wiring, levels, adds a seamless tail loop, measures pitch, and joins the MP3s with their byte ranges.
# Needs numpy, scipy, soundfile and ffmpeg. Usage: python3 prep.py path/to/electric-guitar-FSBS-direct/samples/bridge
import sys, os, json, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
SRC=sys.argv[1]; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../site/audio')
NOTES='C2_s1 E2_s1 F2_s1 A2_s2 C3_s2 D3_s3 E3_s3 G3_s4 B3_s5 C#4_s5 E4_s6 G4_s6 B4_s6 C5_s6 D5_s6 F5_s6 G#5_s6 A#5_s6 C#6_s6'.split()
OPEN=[82.41,110,146.83,196,246.94,329.63]
def wiring(f): # the page's stock bridge pickup, volume pot and cable, as a frequency response
    w=2j*np.pi*np.maximum(f,1); L,R,Cc,Rv,Cb,Rin=2.3,6000,1.1e-10,25e4,6.6e-10,1e6
    zo=1/(1/(Rv+1)+1/Rin+w*Cb); zt=60+zo; zn=1/(1.2e-6+w*Cc+1/zt); return np.abs(zn/(R+w*L+zn)*zo/zt)
def fix(x,sr): # minimum-phase: lift the treble this guitar's lead lost, and undo the wiring the page adds back itself
    n=1<<int(np.ceil(np.log2(len(x)+sr))); f=np.fft.rfftfreq(n,1/sr)
    eq=np.interp(np.log2(np.maximum(f,20)),np.log2([20,1500,2400,3400,4800,6800,9000,13000,24000]),[0,0,2.5,6,9,8,5,0,-20])-20*np.log10(wiring(f))
    eq=np.minimum(eq,14)-np.interp(f,[0,11000,15000,24000],[0,0,20,60]); c=np.fft.irfft(eq/20*np.log(10),n); c[1:n//2]*=2; c[n//2+1:]=0
    return np.fft.irfft(np.fft.rfft(x,n)*np.exp(np.fft.rfft(c,n)),n)[:len(x)]
def one(a):
    nm,l,k=a; p=f"{SRC}/{nm}_{'soft_' if l==0 else ''}{k:02d}.wav"
    if not os.path.exists(p): return None
    x,sr=sf.read(p); m=midi(nm); s=int(nm[-1])-1; f1=440*2**((m-69)/12); o=max(0,onset(x,sr,.05)-int(.003*sr)); x=x[o:]; f0,B,_=fit(x,sr,f1)
    b,aa=[1,-2,1],None; from scipy.signal import butter; b,aa=butter(2,f1*.45/(sr/2),'high'); x=lfilter(b,aa,x); lev=np.sqrt(np.mean(x[:int(.3*sr)]**2)); x=fix(x,sr)
    n=int(.05*sr); env=np.sqrt(np.convolve(x**2,np.ones(n)/n,'same')); cap=float(np.interp(m,[36,52,64,76],[5.5,5,4.5,4])); q=np.nonzero(env>env.max()*10**(-50/20))[0]; end=min(int(cap*sr),q[-1]+n)
    t=np.arange(int(.4*sr),min(end,int(4*sr)),n); sl=np.polyfit(t/sr,20*np.log10(env[t]+1e-9),1)[0]; d=dict(m=m,s=s,l=l,f=round(float(f0),3),o=65.41 if nm=='C2_s1' else OPEN[s],t=round(float(np.clip(-60/sl,1,40)),1))
    tail=20*np.log10(env[end-n]/env.max()); XF=int(.12*sr); y=x[:end].copy(); le=end
    if tail>-46:
        ref=x[le-XF:le]; best=(-9,0)
        for L in range(int(.6*sr),min(int(1.7*sr),le-int(1.2*sr)-XF),max(1,int(sr/f0/40))):
            v=x[le-L-XF:le-L]; c=float(ref@v/np.sqrt((ref@ref)*(v@v)+1e-20)); best=max(best,(c,L))
        c0,L=best
        for L2 in range(L-12,L+13):
            v=x[le-L2-XF:le-L2]; c=float(ref@v/np.sqrt((ref@ref)*(v@v)+1e-20)); best=max(best,(c,L2))
        L=best[1]; v=x[le-L-XF:le-L]; g=float(np.clip(np.sqrt((ref@ref)/(v@v)),.1,.97)); w=np.sin(np.linspace(0,np.pi/2,XF))**2; y[le-XF:le]=ref*(1-w)+v*g*w
        d.update(ls=round((le-L)/sr,6),le=round(le/sr,6),lg=round(g,4),lc=round(best[0],2)); y=np.concatenate([y,x[le-L:le-L+int(.08*sr)]*g]) # a little spare past the seam, for decoders that shift the start
    fo=int(.03*sr); y[-fo:]*=np.linspace(1,0,fo); y[:int(.002*sr)]*=np.linspace(0,1,int(.002*sr)); pk=np.abs(y).max(); y*=.8/pk; d['g']=round(float(.8/pk*lev),5); y=np.concatenate([np.zeros(int(.004*sr)),y])
    T=tempfile.mktemp(suffix='.wav'); sf.write(T,y,sr,subtype='PCM_24'); r=[]
    for ar,br in ((44100,'96k'),(32000,'64k')):
        r.append(subprocess.run(['ffmpeg','-v','error','-i',T,'-ac','1','-ar',str(ar),'-c:a','libmp3lame','-b:a',br,'-map_metadata','-1','-f','mp3','-'],check=True,capture_output=True).stdout)
    os.remove(T); return d,r,len(y)/sr
jobs=[(n,l,k) for n in NOTES for l,K in ((1,3),(0,2)) for k in range(1,K+1)]
with ThreadPoolExecutor(4) as p: R=[r for r in p.map(one,jobs) if r]
big=b'';small=b'';seen={};notes=[]
for d,(a,b),sec in R:
    d['p']=[len(big),len(a)]; big+=a; k=(d['m'],d['l']); seen[k]=seen.get(k,0)+1
    if seen[k]<=(2 if d['l'] else 1) and d['m'] not in (72,82) : d['q']=[len(small),len(b)]; small+=b
    notes.append(d); print(d,round(sec,1))
open(OUT+'/strat.mp3','wb').write(big); open(OUT+'/strat-small.mp3','wb').write(small)
json.dump(dict(name='FSBS Electric Guitar Direct',by='FreePats',lic='CC0 1.0',url='https://freepats.zenvoid.org/ElectricGuitar/clean-electric-guitar.html',notes=notes),open(OUT+'/strat.json','w'),separators=(',',':'))
print(len(notes),'clips',sum(r[2] for r in R),'s',len(big),len(small))
