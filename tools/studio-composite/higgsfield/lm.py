import cv2,numpy as np,mediapipe as mp,sys
from mediapipe.tasks import python as mt
from mediapipe.tasks.python import vision as mv
def run(p):
    d=mv.FaceLandmarker.create_from_options(mv.FaceLandmarkerOptions(base_options=mt.BaseOptions(model_asset_path='../dl/face.task'),running_mode=mv.RunningMode.VIDEO))
    c=cv2.VideoCapture(p);fps=c.get(5);L=[];i=0
    while 1:
        q,f=c.read()
        if not q:break
        r=d.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(f,cv2.COLOR_BGR2RGB)),int(i*1000/fps));i+=1
        L.append(np.array([[a.x*720,a.y*1280] for a in r.face_landmarks[0]]) if r.face_landmarks else np.full((478,2),np.nan))
    return np.array(L),fps
S,fs=run('src10.mp4');G,fg=run('gen.mp4');np.savez('lm.npz',S=S,G=G);print(len(S),len(G),fs,fg,np.isnan(S[:,0,0]).sum(),np.isnan(G[:,0,0]).sum())
n=lambda L,a,b:np.linalg.norm(L[:,a]-L[:,b],axis=1)
mo=lambda L:n(L,13,14)/n(L,10,152)
ts=np.arange(len(S))/fs;tg=np.arange(len(G))/fg;T=np.arange(0,9.7,.01)
for nm,fn in(('mouth',mo),('nose x',lambda L:L[:,1,0]),('nose y',lambda L:L[:,1,1])):
    a=np.interp(T,ts,fn(S));b=np.interp(T,tg,fn(G))
    for lo,hi in((0,970),(30,320),(320,640),(640,940)):
        best=max((np.corrcoef(a[lo+30:hi-30],b[lo+30+k:hi-30+k])[0,1],k*10) for k in range(-30,31) if hi-30+k<=len(b));print(nm,lo/100,hi/100,'corr %.3f lag %d ms'%best)
r=lambda L:np.nanmedian(np.stack([n(L,234,454)/n(L,10,152),n(L,33,263)/n(L,234,454),n(L,48,278)/n(L,234,454),n(L,61,291)/n(L,234,454),n(L,1,152)/n(L,10,152)]),1)
print('proportions src',r(S).round(3),'gen',r(G).round(3))
