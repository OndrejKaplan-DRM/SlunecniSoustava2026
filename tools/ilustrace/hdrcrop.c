// hdrcrop <vstup.hdr> <řádek0> <řádek1> <sloupec0> <sloupec1> <výstup.raw float32 RGB>  (RGBE s RLE, jen potřebný obdélník)
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
int main(int c,char**v){FILE*f=fopen(v[1],"rb");char b[512];int W=0,H=0;while(fgets(b,512,f)){if(sscanf(b,"-Y %d +X %d",&H,&W)==2)break;}
 int r0=atoi(v[2]),r1=atoi(v[3]),c0=atoi(v[4]),c1=atoi(v[5]);if(r1<0){printf("%d %d\n",W,H);return 0;}
 unsigned char*s=malloc(W*4);float*o=malloc((c1-c0)*12);FILE*g=fopen(v[6],"wb");
 for(int y=0;y<r1;y++){int a=fgetc(f),d=fgetc(f),e=fgetc(f),h=fgetc(f);if(a!=2||d!=2||(e<<8|h)!=W){fprintf(stderr,"neni RLE radek %d\n",y);return 1;}
  for(int k=0;k<4;k++){int x=0;while(x<W){int n=fgetc(f);if(n>128){n-=128;int q=fgetc(f);if(y>=r0)for(int i=0;i<n;i++)s[(x+i)*4+k]=q;x+=n;}else{if(y>=r0){for(int i=0;i<n;i++)s[(x+i)*4+k]=fgetc(f);}else fseek(f,n,SEEK_CUR);x+=n;}}}
  if(y<r0)continue;
  for(int x=c0;x<c1;x++){int X=((x%W)+W)%W;unsigned char*p=s+X*4;float m=p[3]?ldexpf(1.f,p[3]-136):0;o[(x-c0)*3]=p[0]*m;o[(x-c0)*3+1]=p[1]*m;o[(x-c0)*3+2]=p[2]*m;}
  fwrite(o,4,(c1-c0)*3,g);}
 fclose(g);printf("%d %d\n",W,H);return 0;}
