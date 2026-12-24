# doplněk k balik.py: soubory, které první aktualizace změnila a teď se liší (i kdyby byly shodné s původní složkou)
import os,sys,hashlib,zipfile
puv,akt1,novy,cil=sys.argv[1:5]
def sez(k):
    r={}
    for d,_,fs in os.walk(k):
        for f in fs:
            p=os.path.join(d,f); r[os.path.relpath(p,k)]=p
    return r
A,U,B=sez(puv),sez(akt1),sez(novy)
def h(p): return hashlib.sha1(open(p,'rb').read()).digest()
def jine(X,k): return k not in X or os.path.getsize(X[k])!=os.path.getsize(B[k]) or h(X[k])!=h(B[k])
zm=[k for k in B if jine(A,k) or jine(U,k)]
jen_u=[k for k in zm if not jine(A,k)]
pryc=[k for k in set(A)|set(U) if k not in B]
print('v balíku',len(zm),'z',len(B),round(sum(os.path.getsize(B[k]) for k in zm)/1e6,1),'MB; jen kvůli první aktualizaci',len(jen_u),jen_u[:5],'; navíc u něj',pryc[:8])
if os.path.exists(cil): os.remove(cil)
kor=os.path.basename(novy)
with zipfile.ZipFile(cil,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
    for k in sorted(zm): z.write(B[k],kor+'/'+k)
print(cil,os.path.getsize(cil),'B')
