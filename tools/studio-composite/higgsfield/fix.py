import cv2,numpy as np,subprocess
from itertools import product
z=np.load('lm.npz');S,G=z['S'],z['G'];n=lambda L,a,b:np.linalg.norm(L[:,a]-L[:,b],axis=1)
F=lambda L:[n(L,13,14)/n(L,10,152),L[:,1,0]/720,L[:,1,1]/1280]
ts=np.arange(len(S))/30;tg=np.arange(len(G))/24;T=np.arange(.2,9.4,.01);sf=[np.interp(T,ts,f) for f in F(S)]
def cost(a,b):return -sum(np.corrcoef(x,np.interp(a*T+b,tg,f))[0,1] for x,f in zip(sf,F(G)))
c,a,b=min((cost(a,b),a,b) for a,b in product(np.arange(.955,1.0101,.001),np.arange(-.12,.121,.01)));print('fit',-c/3,'a',a,'b',b)
gm=F(G)
for lo,hi in((.3,3.2),(3.2,6.4),(6.4,9.3)):
    t=np.arange(lo,hi,.01);x=np.interp(t,ts,F(S)[0]);k=max((np.corrcoef(x,np.interp(a*t+b+d,tg,gm[0]))[0,1],round(d,2)) for d in np.arange(-.2,.21,.01));print('residual',lo,k)
open('fit.txt','w').write(f'{a} {b}')
c=cv2.VideoCapture('gen.mp4');V=[]
while 1:
    q,f=c.read()
    if not q:break
    V.append(f)
clean=np.median(np.stack(V[:120:10])[:,1040:],0)      # desk without the stray yellow blob
Y,X=np.mgrid[0:240,0:720].astype(np.float32);cm=np.clip((X-520)/90,0,1)*np.clip((Y-10)/50,0,1)
RE=[33,7,163,144,145,153,154,155,133,173,157,158,159,160,161,246];LE=[263,249,390,373,374,380,381,382,362,398,384,385,386,387,388,466]
OV=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109]
P=subprocess.Popen('ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s 720x1280 -r 24 -i - -vf scale=1080:1920:flags=lanczos,unsharp=5:5:0.35:5:5:0 -c:v libx264 -preset slow -crf 15 -pix_fmt yuv420p vid.mp4'.split(),stdin=subprocess.PIPE);sh=[]
for i,f in enumerate(V):
    f=f.astype(np.float32);d=np.abs(f[1040:]-clean).max(2);bl=cv2.GaussianBlur((d>22).astype(np.float32),(0,0),9)
    if 125<=i<=185:
        w=cm[...,None];f[1040:]=f[1040:]*(1-w)+clean*w
    m=np.zeros((1280,720),np.float32)
    for E in(RE,LE):
        p=G[i][E];ctr=p.mean(0);r=np.linalg.norm(G[i][33]-G[i][263])*.43;cv2.circle(m,tuple(int(v) for v in ctr+[0,r*.02]),int(r),1,-1)
    ov=np.zeros((1280,720),np.float32);cv2.fillPoly(ov,[np.int32(G[i][OV])],1);m=cv2.GaussianBlur(m*ov,(0,0),1.5);B,g,R=cv2.split(f)
    k=np.clip((B-1.0*R-2)/22,0,1)*m;k=cv2.GaussianBlur(k,(0,0),1.6)       # violet coating glare -> soft neutral reflection
    L=.62*R+.30*g+.08*B
    N=np.stack([L*.80,L*.86,L*1.04],2)*.94
    o=f*(1-k[...,None])+N*k[...,None]
    o=np.clip(o,0,255).astype(np.uint8);P.stdin.write(o.tobytes())
    if i in(100,128,140,150,160,176):sh.append(np.vstack([V[i][270:440,240:520],o[270:440,240:520],cv2.resize(o[900:1280],(280,150))]))
P.stdin.close();P.wait();cv2.imwrite('fx.jpg',np.hstack(sh))
