"""Zvýraznění dvou tmavých míst u dna pláště (P02): python3 tools/ilustrace/maska_mist.py <p02_rez.png> <p02_rez.json> <výstup.png>"""
import cv2, numpy as np, json, sys
src, js, out = sys.argv[1:4]
a=cv2.imread(src, cv2.IMREAD_UNCHANGED); h,w=a.shape[:2]; J=json.load(open(js))
rgb=a[...,:3].astype(np.float32)/255; V=rgb.max(2)
yy,xx=np.mgrid[0:h,0:w]; m=np.zeros((h,w),np.float32)
for k in ('afrika','pacifik'):
    x,y=J[k][0]*w,J[k][1]*h
    d=np.hypot(xx-x,yy-y)/w
    m=np.maximum(m,np.clip((0.115-d)/0.02,0,1)*np.clip((0.42-V)/0.10,0,1))
m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.float32))
n,l,st,_=cv2.connectedComponentsWithStats((m>0.4).astype(np.uint8)); big=[i for i in range(1,n) if st[i,4]>0.0012*w*w]; 
ko=np.zeros((h,w),np.float32)
for k in ('afrika','pacifik'):
    x,y=int(J[k][0]*w),int(J[k][1]*h); b=max(range(1,n),key=lambda i: st[i,4]/(1+((st[i,0]+st[i,2]/2-x)**2+(st[i,1]+st[i,3]/2-y)**2)/(0.03*w)**2)); ko=np.maximum(ko,(l==b))
m=m*ko
m=cv2.GaussianBlur(m,(0,0),w*0.0022)
hr=np.clip(cv2.GaussianBlur(m,(0,0),w*0.011)*1.6-m*0.9,0,1)
o=np.zeros((h,w,3),np.float32)
o+=m[...,None]*np.array([1.0,0.62,0.24])*0.50*(0.55+0.9*V[...,None])   # BGR: modrá uvnitř
o+=hr[...,None]*np.array([1.0,0.72,0.42])*0.75
o=cv2.resize(o,(900,900),interpolation=cv2.INTER_AREA)
cv2.imwrite(out,(np.clip(o,0,1)*255).astype(np.uint8)); print(m.max(), big)
