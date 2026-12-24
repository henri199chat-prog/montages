import cv2,numpy as np,mediapipe as mp
from mediapipe.tasks import python as mt
from mediapipe.tasks.python import vision as mv
d=mv.FaceLandmarker.create_from_options(mv.FaceLandmarkerOptions(base_options=mt.BaseOptions(model_asset_path='dl/face.task'),running_mode=mv.RunningMode.VIDEO))
O=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109]
c=cv2.VideoCapture('full.mp4');L=[];i=0
while 1:
    q,f=c.read()
    if not q:break
    r=d.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(f,cv2.COLOR_BGR2RGB)),i*33);i+=1
    L.append(np.float32([[r.face_landmarks[0][j].x*720,r.face_landmarks[0][j].y*1280] for j in O]) if r.face_landmarks else np.full((36,2),np.nan,np.float32))
L=np.array(L);print(len(L),'missing',np.isnan(L[:,0,0]).sum());np.save('comp/oval.npy',L)
c=cv2.VideoCapture('full.mp4');t=[]
for i in range(len(L)):
    q,f=c.read()
    if i in(5,60,200,255,330,430):
        g=np.clip(f*1.4+15,0,255).astype(np.uint8);cv2.polylines(g,[np.int32(L[i])],True,(0,255,0),1);t.append(g[180:600,220:560])
cv2.imwrite('comp/oval.jpg',np.vstack([np.hstack(t[:3]),np.hstack(t[3:])]))
