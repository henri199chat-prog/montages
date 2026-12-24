import cv2,numpy as np,sys,subprocess
src,al,out=sys.argv[1:4];stills=len(sys.argv)==5;S0,S1=(int(sys.argv[4]),int(sys.argv[5])) if len(sys.argv)>5 else (0,9**9);cv2.setNumThreads(1)
bg=cv2.imread('comp/bg.png').astype(np.float32);fg=cv2.imread('comp/fg.png').astype(np.float32);fm=cv2.imread('comp/fgm.png',0)[...,None].astype(np.float32)/255
W,H=1080,1920;k=1.5*1.08;M=np.float32([[k,0,W-720*k+2],[0,k,64*1.5]])
Y,X=np.mgrid[0:H,0:W].astype(np.float32)
ss=lambda v,a,b:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
gate=ss(Y,870,960);wl=np.clip(1-X/650,0,1)[...,None];gr=ss(X,780,1080)[...,None]
bgw=cv2.GaussianBlur(bg,(0,0),28)
vig=(1-.28*ss(np.hypot((X-540)/760,(Y-900)/1250),.55,1.25))[...,None]
rng=np.random.default_rng(1);gn=[cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype(np.float32),(0,0),.8)[...,None]*3.5 for _ in range(6)]
def frame(f,a,i):
    f=cv2.warpAffine(f,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    a=cv2.warpAffine(a,M,(W,H),flags=cv2.INTER_LINEAR).astype(np.float32)/255
    a=ss(cv2.GaussianBlur(a,(0,0),1.3),.22,.95)
    ycc=cv2.cvtColor(np.clip(f,0,255).astype(np.uint8),cv2.COLOR_BGR2YCrCb)
    skin=ss(cv2.GaussianBlur(ycc[...,1].astype(np.float32),(0,0),3),134,142)
    cl=(gate*(1-skin))[...,None]
    g=f.mean(2,keepdims=True);cloth=(g*.85+f*.15)*.50+2;b=ss(Y,1580,1640)[...,None];cloth=cloth*(1-b)+np.minimum(cloth,34)*b
    p=f*(1-cl)+cloth*cl
    p=p*np.float32([.93,.985,1.04])                      # same warm light as the room
    p=p*(1-cl*(1-np.float32([1.14,1.0,.985])))
    p=p*(1+wl*np.float32([-.12,.0,.14]))*(1+gr*(.35+.65*cl)*np.float32([-.05,.10,-.10]))
    e=cv2.GaussianBlur(a,(0,0),14)
    rim=(np.clip(1-e,0,1)*a)[...,None]
    p=p+rim*bgw*.42
    lo=ss(Y,1560,1640);a=a*(1-lo)+ss(a,.55,1)*lo
    A=a[...,None]
    sh=cv2.GaussianBlur(a,(0,0),24);sh=np.roll(sh,26,0)[...,None]*ss(Y,1690,1735)[...,None]
    o=(bg*(1-.6*sh))*(1-A)+p*A
    o=o*(1-fm)+fg*fm
    return np.clip(o*vig+gn[i%6],0,255).astype(np.uint8)
c=cv2.VideoCapture(src);m=cv2.VideoCapture(al);i=0;t=[]
if not stills:
    P=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-','-c:v','libx264','-preset','fast','-crf','17','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
while 1:
    q,f=c.read();q2,a=m.read()
    if not(q and q2):break
    if i<S0:
        i+=1;continue
    if i>=S1:break
    if stills:
        if i in(5,60,120):t.append(frame(f,a[...,0],i))
    else:P.stdin.write(frame(f,a[...,0],i).tobytes())
    i+=1
if stills:cv2.imwrite(out,cv2.resize(np.hstack(t),None,fx=.58,fy=.58,interpolation=cv2.INTER_AREA));cv2.imwrite('comp/one.png',t[1])
else:P.stdin.close();P.wait()
