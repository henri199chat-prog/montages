# Builds index.html (a teleprompter page) from lines.json and checks that every line fits its scene.
import json,re,os
D=os.path.dirname(os.path.abspath(__file__)); L=json.load(open(D+'/lines.json')); prev=0; words=0
for a,b,s,_ in L:
    assert a>=prev and b>a,(a,s); prev=b; n=len(s.split()); words+=n; r=n/(b-a); print(f'{a:5.1f}-{b:4.1f}  {r:.1f} words/s {"FAST" if r>3 else ""}')
print('lines',len(L),'words',words)
t=open(D+'/template.html').read(); open(D+'/index.html','w').write(t.replace('/*LINES*/[]',json.dumps(L,ensure_ascii=False)))
