"""mřížka různě velkých snímků: python3 -I mr.py <výstup.jpg> <výška řádku> soubor soubor / soubor … („/“ = nový řádek)"""
import sys
from PIL import Image, ImageDraw, ImageFont
out,h,*f=sys.argv[1:]; h=int(h); F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15)
R=[[]]
for x in f:
    if x=='/': R.append([]); continue
    i=Image.open(x).convert('RGB'); i=i.resize((round(i.width*h/i.height),h)); d=ImageDraw.Draw(i); n=x.split('/')[-1].rsplit('.',1)[0]; d.text((7,5),n,font=F,fill='black'); d.text((6,4),n,font=F,fill='yellow'); R[-1].append(i)
W=max(sum(i.width+6 for i in r) for r in R); c=Image.new('RGB',(W,(h+6)*len(R)))
for j,r in enumerate(R):
    x=0
    for i in r: c.paste(i,(x,j*(h+6))); x+=i.width+6
c.save(out,quality=88); print(c.size)
