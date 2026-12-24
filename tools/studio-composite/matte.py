import onnxruntime as ort,cv2,numpy as np,sys
src,out=sys.argv[1:3]
s=ort.InferenceSession('dl/rvm.onnx',providers=['CPUExecutionProvider'])
c=cv2.VideoCapture(src);r=[np.zeros((1,1,1,1),np.float32)]*4;d=np.array([0.4],np.float32)
W=720;H=1280
w=cv2.VideoWriter(out,cv2.VideoWriter_fourcc(*'FFV1'),30,(W,H),False);n=0
while 1:
    k,f=c.read()
    if not k:break
    x=cv2.cvtColor(f,cv2.COLOR_BGR2RGB).astype(np.float32).transpose(2,0,1)[None]/255
    fg,p,*r=s.run(None,dict(src=x,r1i=r[0],r2i=r[1],r3i=r[2],r4i=r[3],downsample_ratio=d))
    w.write((p[0,0]*255).astype(np.uint8));n+=1
print(n)
