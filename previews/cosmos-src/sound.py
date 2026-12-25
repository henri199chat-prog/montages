# Original soundtrack for CosmosReel: every sound is synthesised here (numpy only), timed from timeline.json.
import json, os, subprocess, wave, numpy as np
D=os.path.dirname(os.path.abspath(__file__)); T=json.load(open(D+'/../../video/src/cosmos/timeline.json')); SR=48000; N=int(T['total']*SR); mix=np.zeros((N,2)); wet=np.zeros((N,2)); R=np.random.default_rng(4)
tt=lambda d:np.arange(int(d*SR))/SR
def add(x,at,g=1,pan=0,send=.25):
    i=int(at*SR); x=x[:max(0,N-i)]
    if i<0 or not len(x):return
    s=np.stack([x*np.sqrt((1-pan)/2),x*np.sqrt((1+pan)/2)],1)*g*1.414; mix[i:i+len(x)]+=s; wet[i:i+len(x)]+=s*send
def band(n,lo,hi):
    f=np.fft.rfft(R.standard_normal(n)); q=np.fft.rfftfreq(n,1/SR); f*=1/(1+(lo/np.maximum(q,1))**4)/(1+(q/hi)**4); x=np.fft.irfft(f,n); return x/np.abs(x).max()
def whoosh(d,peak=.6,bright=1):
    t=tt(d); n=len(t); e=np.where(t<peak*d,(t/(peak*d))**2.2,((d-t)/(d*(1-peak)))**1.6); k=np.clip(np.sin(np.pi*t/d),0,1); return (band(n,90,500)*(1-k*.7)+band(n,500,2600*bright)*k*.8)*e
def boom(d=2.4,f=48): t=tt(d); return np.sin(2*np.pi*(f*t+26*(1-np.exp(-t*16))/16*2))*np.exp(-t*2.2)*np.minimum(1,t*400)+band(len(t),40,300)*np.exp(-t*16)*.4
def pluck(f,d=1.3): t=tt(d); return (np.sin(2*np.pi*f*t+1.6*np.exp(-t*14)*np.sin(2*np.pi*f*3.01*t))*np.exp(-t*4.5)+.25*np.sin(2*np.pi*f*2*t)*np.exp(-t*8))*np.minimum(1,t*900)
def bell(f,d=2.4): t=tt(d); return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*k) for r,a,k in [(1,1,2),(2.01,.45,3.2),(2.99,.28,5),(5.2,.12,9)])*np.minimum(1,t*700)
def tick(f=1900): t=tt(.05); return np.sin(2*np.pi*f*t)*np.exp(-t*120)
def thud(): t=tt(.35); return np.sin(2*np.pi*(150*t-90*t*t))*np.exp(-t*16)+.5*np.sin(2*np.pi*233*t)*np.exp(-t*22)
hz=lambda m:440*2**((m-69)/12)
def pad(notes,a,b,g,fi=1.2,fo=1.4,br=1.):
    d=b-a; t=tt(d); e=np.minimum(1,t/fi)*np.minimum(1,(d-t)/fo); e=e*e*(3-2*e)
    for c,pan in((-.35,-.6),(.35,.6)):
        x=np.zeros(len(t))
        for m in notes:
            f=hz(m)
            for k in range(1,6): x+=np.sin(2*np.pi*f*k*(1+c*.004)*t+m*k+.3*np.sin(.5*t+m))/k**(2.3-.5*br)*(1+.25*np.sin(2*np.pi*.11*k*t+m))
        add(x/len(notes)*e,a,g,pan,.5)
# bed: wide and slow in space, light and playful on the comparison boards
pad([38,45,53,57],0,T['galaxy']+.6,.13,.05,1)
pad([34,46,53,58,62],T['galaxy']-.3,T['shrink1']+.7,.17)
pad([41,53,57,60],T['shrink1'],T['ask1']+.6,.09); pad([38,50,57,65],T['ask1'],T['virus']+.4,.08); pad([41,53,60,69],T['virus'],T['big']+.5,.1)
pad([36,48,55,60,63],T['big'],T['pull2']+.6,.15)
pad([34,46,53,62,65],T['pull2'],T['ball']+.6,.2,1.6); pad([39,46,55,58,67],T['ball']-.4,T['shrink2']+.8,.2,.9,1.4,1.3)
pad([41,53,57,60],T['shrink2'],T['ask2']+.6,.09); pad([38,50,57,65],T['ask2'],T['atom']+.5,.08); pad([34,46,53,62],T['atom'],T['leave']+1.0,.1)
def arp(a,b,seqs,step=.3):
    t=a;i=0
    while t<b-.1:
        s=seqs[int((t-a)/2.4)%len(seqs)]; m=s[i%len(s)]; add(pluck(hz(m)),t,.085*(1.25 if i%4==0 else .85),(-.4,.1,.45,-.1)[i%4],.45); t+=step;i+=1
A=[[65,72,77,81,79,77,72,69],[62,69,74,77,81,77,74,69],[58,65,70,74,77,74,70,65],[60,67,72,76,79,76,72,67]]
arp(T['shrink1']+.3,T['big']-.2,A); arp(T['shrink2']+.3,T['leave']-.3,A)
# moves
add(boom(2.6,52),0,.42); add(whoosh(1.9,.62),T['pull1']-.35,.5); add(boom(3,44),T['galaxy']-.05,.55); add(bell(hz(74),3),T['galaxy'],.1)
add(bell(hz(86),1.4),T['here']+.1,.09,.3)
n=44
for i in range(n): add(tick(1500+i*22),T['count']+.3+(T['countEnd']-T['count']-.3)*(i/n)**.8,.1,(i%2-.5)*.6,.1)
add(boom(2,55),T['countEnd'],.42); add(bell(hz(81)),T['countEnd'],.13)
for k in('shrink1','shrink2'): add(whoosh(1.4,.5)[::-1],T[k]-.05,.36)
for k in('match1','match2'): add(bell(hz(77),1.8),T[k]+.75,.11); add(thud(),T[k]+.1,.2)
for k in('house','sand','virus'): add(whoosh(.45,.5,1.6),T[k]-.3,.2); add(pluck(hz(84),.5),T[k]+.02,.13)
for k in('houseX','sandX'): add(thud(),T[k]+.03,.5); add(thud()*.7,T[k]+.13,.35)
for j,m in enumerate((77,81,84,89)): add(bell(hz(m),1.8),T['virusOk']+j*.07,.13,(j-1.5)*.3)
add(whoosh(1.2,.5),T['big']-.35,.36); add(whoosh(1.2,.7),T['row']-.95,.42); add(boom(3,40),T['row']-.05,.6)
S=[60,62,63,65,67,68,70,72,74,75,77,79,80,82,84,86,87]
for i,m in enumerate(S): add(pluck(hz(m),.6),T['row']+i/16*(T['rowEnd']-T['row']),.16,-.7+1.4*i/16,.3)
add(boom(2.6,50),T['seventeen'],.55); [add(bell(hz(m)),T['seventeen'],.09) for m in(72,75,79)]
add(whoosh(3.4,.45,1.3),T['pull2']-.2,.55); add(boom(3.2,42),T['field'],.45)
for i in range(46): add(bell(hz(R.choice([82,84,87,89,91,94,96])),1),T['field']+.2+R.random()*(T['ball']-T['field']),.022+.02*R.random(),R.uniform(-.9,.9),.8)
add(boom(3.6,38),T['ballLabel'],.55); add(bell(hz(70),3.4),T['ballLabel'],.12); add(bell(hz(79),1.6),T['ballLabel']+.75,.09)
# bus: engine, brakes, a friendly two-note horn
a,b=T['busIn']-.1,T['busStop']+.9; t=tt(b-a); rpm=np.interp(t,[0,T['busStop']-a,b-a],[62,34,30]); ph=2*np.pi*np.cumsum(rpm)/SR; en=(np.sign(np.sin(ph))*.3+np.sin(ph)+.6*np.sin(2*ph+1)+.35*np.sin(3*ph)); e=np.minimum(1,t/.25)*np.minimum(1,(b-a-t)/.7); add((en+band(len(t),80,700)*.5)*e,a,.12,0,.08)
add(whoosh(.45,.3,1.4),T['busIn']-.4,.2)
t=tt(.35); add(np.sin(2*np.pi*(1850*t-900*t*t))*np.sin(np.pi*t/.35)**2,T['busStop']-.33,.05)
for at,d in((.12,.13),(.31,.34)):
    t=tt(d); e=np.minimum(1,t/.012)*np.minimum(1,(d-t)/.04); add(sum(np.sin(2*np.pi*f*k*t)/k for f in(349.2,440) for k in range(1,7))*e,T['busStop']+at,.1,.1,.25)
add(bell(hz(84),1.6),T['busLen']+.35,.12)
add(whoosh(.9,.6,1.7),T['atom']-.5,.42); add(boom(1.6,58),T['atom']+.05,.35)
for i in range(16): add(pluck(hz([89,93,96,101][i%4]),.35),T['atom']+.2+i*.15,.03,(-1)**i*.6,.7)
add(bell(hz(93),2),T['atomLabel']+.05,.1)
# the end: everything falls away, then almost nothing
add(whoosh(2.8,.3),T['leave']-.2,.5); add(boom(4,36),T['leave']+.1,.5)
pad([33,45],T['dot']-.4,T['total'],.075,1.5,2.5,.2)
t=tt(4); add(sum(np.sin(2*np.pi*hz(m)*t+m) for m in(57,64,69))/3*np.minimum(1,t/.5)*np.exp(-t*.7),T['nobody'],.16,0,.9); add(boom(3.4,34),T['nobody'],.3)
# reverb: exponential noise, FFT convolution
L=int(2.6*SR); ir=np.stack([band(L,180,5200)*np.exp(-np.arange(L)/SR*2.6) for _ in range(2)],1); ir/=np.sqrt((ir**2).sum(0)); M=1<<int(np.ceil(np.log2(N+L)))
for c in range(2): mix[:,c]+=np.fft.irfft(np.fft.rfft(wet[:,c],M)*np.fft.rfft(ir[:,c],M),M)[:N]*.55
mix=np.tanh(mix*1.25)/1.1; mix[-int(.5*SR):]*=np.linspace(1,0,int(.5*SR))[:,None]
w=wave.open('/tmp/cosmos_raw.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix/np.abs(mix).max()*.9,-1,1)*32767).astype('<i2').tobytes()); w.close()
out=D+'/../../video/public/cosmos/mix.m4a'
p=subprocess.run(['ffmpeg','-hide_banner','-i','/tmp/cosmos_raw.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=14:print_format=json','-f','null','-'],capture_output=True,text=True).stderr; m=json.loads(p[p.rindex('{'):p.rindex('}')+1])
subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/cosmos_raw.wav','-af',f"loudnorm=I=-14:TP=-1.5:LRA=14:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample=48000",'-c:a','aac','-b:a','192k',out],check=True); print(m['input_i'],m['input_tp'],m['input_lra'])
