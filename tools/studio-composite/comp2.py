# v2: semantic masks (hair / face / skin / clothes) so only clothes are recoloured; light follows the set
import cv2,numpy as np,sys,subprocess,mediapipe as mp
from mediapipe.tasks import python as mt
from mediapipe.tasks.python import vision as mv
src,al,out,S0,S1=sys.argv[1:4]+[int(v) for v in sys.argv[4:6]];stills=len(sys.argv)>6
cv2.setNumThreads(1)
seg=mv.ImageSegmenter.create_from_options(mv.ImageSegmenterOptions(base_options=mt.BaseOptions(model_asset_path='dl/seg.tflite'),output_confidence_masks=True))
W,H=1080,1920;k=1.62;M=np.float32([[k,0,W-720*k+2],[0,k,96]])
Y,X=np.mgrid[0:H,0:W].astype(np.float32)
ss=lambda v,a,b:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
G=lambda i,s:cv2.GaussianBlur(i,(0,0),s)
def big(i,s):                                   # fast large blur
    q=max(1,int(s/5));r=cv2.resize(i,(W//q,H//q),interpolation=cv2.INTER_AREA);return cv2.resize(G(r,s/q),(W,H),interpolation=cv2.INTER_LINEAR)
bg=cv2.imread('comp/bg.png').astype(np.float32)/255;fg=cv2.imread('comp/fg.png').astype(np.float32)/255;fm=cv2.imread('comp/fgm.png',0)[...,None].astype(np.float32)/255
desk=ss(Y,1690,1740)[...,None]
wall=G(bg**2.2,4.5)**(1/2.2);wall=wall**1.25*.84  # deeper blur, darker room: subject becomes the brightest thing
lamp=np.exp(-(((X-78)/330)**2+((Y-720)/420)**2))[...,None];wall=wall*(1+.45*lamp)
bg=wall*(1-desk)+bg*desk;bgw=big(bg,40);fg=fg*(1-.10*(1-ss(X,700,800))[...,None])
vig=(1-.30*ss(np.hypot((X-540)/760,(Y-880)/1250),.55,1.25))[...,None]
WARM=np.float32([.38,.72,1.0]);GRN=np.float32([.45,1.0,.35])
rng=np.random.default_rng(1);gn=[G(rng.normal(0,1,(H,W)).astype(np.float32),.8)[...,None]*.012 for _ in range(6)]
OV=np.load('comp/oval.npy');OV=(np.roll(OV,1,0)*.15+OV*.7+np.roll(OV,-1,0)*.15) if len(OV)>2 else OV;OV[0]=np.load('comp/oval.npy')[0];OV[-1]=np.load('comp/oval.npy')[-1]
prev=None
def masks(f):
    global prev
    r=seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(f[100:820].copy(),cv2.COLOR_BGR2RGB)))
    m=np.stack([c.numpy_view().squeeze() for c in r.confidence_masks],-1);m=m if prev is None else .6*m+.4*prev;prev=m
    o=np.zeros((1280,720,6),np.float32);z=cv2.resize(m,(720,720),interpolation=cv2.INTER_LINEAR);o[100:820]=z;o[820:]=z[-1:]
    return o
def frame(f,a,i):
    s=masks(f)
    f=cv2.warpAffine(f,M,(W,H),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)/255
    f=np.clip(f,0,1);a=cv2.warpAffine(a,M,(W,H)).astype(np.float32)/255;a=ss(G(a,1.4),.22,.92)
    q=OV[i];q=q.mean(0)+(q-q.mean(0))*np.float32([1.008,1.015]);q=q*k+np.float32([W-720*k+2,96])   # tracked face outline is never cut
    fo=np.zeros((H,W),np.uint8);cv2.fillPoly(fo,[np.int32(q*16)],255,cv2.LINE_AA,4);a=np.maximum(a,G(fo.astype(np.float32)/255,2.2))
    w=lambda n:cv2.warpAffine(s[...,n],M,(W,H),borderMode=cv2.BORDER_REPLICATE)
    hair,face,skinb,cl=w(1),w(3),w(2),w(4)
    ycc=cv2.cvtColor(f,cv2.COLOR_BGR2YCrCb);sk=ss(G(ycc[...,1],3),.522,.555)
    head=np.clip(hair+face,0,1)
    low=ss(Y,1300,1360)                          # below the chest: hands vs sleeve by colour
    cloth=G(ss(np.maximum(cl,low),.35,.75)*(1-sk*np.maximum(low,1-ss(cl,.6,.9)))*(1-ss(head,.25,.6)),2)[...,None]
    hw=G(ss(hair,.3,.8),4)[...,None]
    # head geometry
    hm=ss(head,.4,.6);t=hm.sum()+1e-3;cx=(hm*X).sum()/t;hwid=np.sqrt((hm*(X-cx)**2).sum()/t)*1.9
    u=np.clip((X-cx)/hwid,-1.3,1.3)
    g=f.mean(2,keepdims=True)
    # neutral hair and natural skin
    p=f*(1-.55*hw)+(g*np.float32([.94,.98,1.05]))*.55*hw
    skc=(1-cloth)
    lum=p.mean(2,keepdims=True);warm=(p*.86+lum*.14)*np.float32([.955,.955,1.085]);p=p*(1-skc)+warm*skc
    p=p*(1-skc)+(np.clip(p,0,1)**1.06*1.06)*skc
    c=g*np.float32([.98,.955,1.0])*.46;p=p*(1-cloth)+np.minimum(c,.30)*cloth
    # light: warm key from the lantern side, soft falloff to the right
    nearhead=big(hm,45);sh=(1-.24*ss(u,-.15,1.05)*nearhead+.10*ss(-u,-.1,.9)*nearhead)[...,None]
    p=p*sh*(1-.20*ss(Y,1250,1400)[...,None]*skc)
    b=big(a,26);gx=cv2.Sobel(b,cv2.CV_32F,1,0,ksize=3)
    L=np.clip(gx*9,0,1)*a*ss(X,1000,300);R=np.clip(-gx*9,0,1)*a*ss(X,450,900)
    alb=(.25+.75*np.clip(g*1.6,0,1))
    p=p+(L[...,None]*WARM*.30+R[...,None]*GRN*.13)*alb*(1-.35*hw)
    e=np.clip(1-big(a,12),0,1)*a;p=p*(1-.45*e[...,None])+bgw*.45*e[...,None]*1.0   # light wrap
    floor=ss(Y,1560,1660)[...,None];ns=(1-ss(sk,.2,.6))[...,None];p=p*(1-floor*ns)+np.minimum(p,.11)*floor*ns
    lo=ss(Y,1560,1640);a2=a*(1-lo)+ss(a,.55,1)*lo;A=a2[...,None]
    d=np.roll(big(a,24),26,0)[...,None]*desk
    amb=np.roll(big(a,60),18,1)[...,None]*(1-desk)
    o=bg*(1-.6*d)*(1-.22*amb)*(1-A)+p*A
    o=o*(1-fm)+fg*fm
    o=o*vig;o=np.clip(o,0,1);l=o.mean(2,keepdims=True);o=o+(np.float32([.015,.004,-.006])*(1-l)**3)   # one grade over everything
    o=o+.10*np.clip(big(np.clip(o-.62,0,1),22),0,1)*2+gn[i%6]
    return (np.clip(o,0,1)*255).astype(np.uint8)
c=cv2.VideoCapture(src);m=cv2.VideoCapture(al);i=0;t=[]
if not stills:P=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
while i<S1:
    q,f=c.read();q2,a=m.read()
    if not(q and q2):break
    if stills:
        if i in(60,255,430):t.append(frame(f,a[...,0],i))
    elif i>=S0-4:
        r=frame(f,a[...,0],i)
        if i>=S0:P.stdin.write(r.tobytes())
    i+=1
if stills:
    cv2.imwrite(out+'.jpg',cv2.resize(np.hstack(t),None,fx=.58,fy=.58,interpolation=cv2.INTER_AREA));cv2.imwrite(out+'_z.jpg',np.hstack([t[0][360:1080,200:900],t[1][360:1080,200:900]]))
else:P.stdin.close();P.wait()
