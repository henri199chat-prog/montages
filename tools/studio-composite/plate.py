import cv2,numpy as np,onnxruntime as ort
r=cv2.imread('comp/ref.png');H,W=r.shape[:2]
def poly(p,b=1.2):
    m=np.zeros((H*4,W*4),np.uint8);cv2.fillPoly(m,[np.int32(np.array(p)*4)],255)
    return cv2.GaussianBlur(cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA),(0,0),b)
lap=poly([(-5,1307.5),(200,1316),(425,1329),(440,1331),(452,1337),(459,1348),(470,1394),(485,1455),(508,1564),(704,1583),(708,1588),(706,1595),(552,1672),(-5,1680)],.8)
mic=np.maximum.reduce([poly(p,.9) for p in [
 [(838,1070),(845,1055),(862,1049),(905,1045),(930,1050),(945,1058),(945,1400),(880,1400),(872,1370),(864,1365),(858,1300),(855,1240),(848,1170),(838,1110)],
 [(816,1290),(840,1262),(842,1250),(862,1246),(945,1246),(945,1345),(822,1340),(820,1330),(828,1326),(824,1310),(817,1306)],
 [(902,1395),(945,1395),(945,1530),(902,1530)],
 [(808,1540),(820,1526),(860,1517),(905,1514),(945,1514),(945,1582),(870,1580),(815,1566),(808,1556)]]])
s=ort.InferenceSession('dl/rvm.onnx',providers=['CPUExecutionProvider'])
x=cv2.cvtColor(r,cv2.COLOR_BGR2RGB).astype(np.float32).transpose(2,0,1)[None]/255
z=[np.zeros((1,1,1,1),np.float32)]*4
for _ in range(3):
    o=s.run(None,dict(src=x,r1i=z[0],r2i=z[1],r3i=z[2],r4i=z[3],downsample_ratio=np.array([.3],np.float32)));z=o[2:]
man=(o[1][0,0]>.03).astype(np.uint8)*255
man=cv2.dilate(man,np.ones((23,23),np.uint8))
hole=np.maximum(man,cv2.dilate(((lap>3)|(mic>3)).astype(np.uint8)*255,np.ones((9,9),np.uint8)))
hole[1500:]=np.where(man[1500:]>0,0,hole[1500:]);hole[1520:]=np.maximum(0,hole[1520:]*0)
# rebuild the red framed poster (mirror its left half) and a clean strip of wall beside it
c0=243
for x in range(283,335):
    sx=2*c0-x
    if 0<=sx<W:
        dy=int(round((x-sx)*.155));col=np.roll(r[:,sx],dy,0);r[318-6:612,x]=col[318-6:612]
wall=r[620:636,268:290].reshape(-1,3).mean(0)
g=np.linspace(.92,1,340)[:,None,None];r[300:640,335:352]=wall*g
hole[300:614,270:350]=0
hole[614:640,335:350]=0
k=.5;sm=cv2.resize(r,None,fx=k,fy=k,interpolation=cv2.INTER_AREA);hm=cv2.resize(hole,(sm.shape[1],sm.shape[0]),interpolation=cv2.INTER_NEAREST)
f=cv2.resize(cv2.inpaint(sm,hm,6,cv2.INPAINT_TELEA),(W,H))
hs=cv2.GaussianBlur(hole,(0,0),3)[...,None]/255.
bg=r*(1-hs)+f*hs
# lens blur on wall, desk stays sharper
def disk(im,R):
    y,x=np.mgrid[-R:R+1,-R:R+1];q=(x*x+y*y<=R*R).astype(np.float32);return cv2.filter2D(im.astype(np.float32),-1,q/q.sum(),borderType=cv2.BORDER_REPLICATE)
lin=(bg/255.)**2.2;bl=disk(lin,7)**(1/2.2)*255
yy=np.clip((np.arange(H)-1490)/60,0,1)[:,None,None]
bg=bl*(1-yy)+bg*yy
S=(1080,1920)
up=lambda i:cv2.resize(np.clip(i,0,255).astype(np.uint8),S,interpolation=cv2.INTER_CUBIC)
cv2.imwrite('comp/bg.png',up(bg));cv2.imwrite('comp/fg.png',up(r));cv2.imwrite('comp/fgm.png',up(np.maximum(lap,mic)))
