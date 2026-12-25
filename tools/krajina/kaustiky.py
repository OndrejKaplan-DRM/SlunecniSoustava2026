import numpy as np, cv2, sys
L=6.0
def vlny(seed, n=26, smer=0.5, rozptyl=1.15, lmin=0.24, lmax=4.2, sk=0.062, p=0.0):
    r=np.random.default_rng(seed); out=[]; pouz=set(); i=0
    while len(out)<n:
        lam=lmax*(lmin/lmax)**((len(out)+0.5*r.random())/ (n-0.5)); k=2*np.pi/lam
        a=smer+rozptyl*r.normal()*0.9
        m,q=round(k*np.cos(a)*L/2/np.pi), round(k*np.sin(a)*L/2/np.pi)
        i+=1
        if (m,q)==(0,0) or (m,q) in pouz or (-m,-q) in pouz: 
            if i<4000: continue
        pouz.add((m,q)); kx,ky=2*np.pi*m/L,2*np.pi*q/L; k=np.hypot(kx,ky)
        s=sk*(k/ (2*np.pi/1.0))**p
        out.append((kx,ky,s/k,np.sqrt(9.81*k+7.3e-5*k**3),r.uniform(0,6.283)))
    return np.array(out)
def grad(P,W,t):
    g=np.zeros(P.shape)
    for kx,ky,a,w,f in W:
        c=np.cos(P[...,0]*kx+P[...,1]*ky-w*t+f)*a; g[...,0]+=kx*c; g[...,1]+=ky*c
    return g
def kaustika(W,h,N=256,M=5,t=0):
    c=0.2481*h; n=N*M; x=(np.arange(n)+0.5)/n*L; im=np.zeros((N,N))
    for blk in np.array_split(x,12):
        P=np.stack(np.meshgrid(x,blk),-1); Q=P+c*grad(P,W,t)
        i=np.floor(Q[...,0]/L*N).astype(int)%N; j=np.floor(Q[...,1]/L*N).astype(int)%N
        im+=np.bincount((j*N+i).ravel(),minlength=N*N).reshape(N,N)
    im/=M*M
    sg=max(0.45,0.00465*h/(L/N)*0.8); b=cv2.copyMakeBorder(im,16,16,16,16,cv2.BORDER_WRAP); return cv2.GaussianBlur(b,(0,0),sg)[16:-16,16:-16]
def obr(a): return np.clip((a*0.30)**(1/2.2)*255,0,255).astype(np.uint8)
if __name__=='__main__':
    rows=[]
    for nm,kw in dict(a=dict(seed=1),b=dict(seed=2,rozptyl=2.2),c=dict(seed=3,rozptyl=2.2,p=-0.25),d=dict(seed=4,rozptyl=2.2,p=0.25,sk=.055),e=dict(seed=5,rozptyl=1.6,lmin=0.4,sk=.075)).items():
        W=vlny(**kw); mss=0.5*np.sum((W[:,2]*np.hypot(W[:,0],W[:,1]))**2)
        row=[]
        for h in (0.7,1.4,2.4,4.0):
            k=kaustika(W,h); row.append(obr(k)); print(nm,h,'mss %.4f'%mss,'std %.2f'%k.std(), 'max %.1f'%k.max())
        rows.append(np.concatenate([np.tile(x,(1,1)) for x in row],1))
    cv2.imwrite('/tmp/w/kau/d.png',np.concatenate(rows,0))
