const W=1080,H=1920;const cv=document.getElementById('c'),g=cv.getContext('2d');
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const gauss=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(6.28318*r());
// value noise fbm 3D
const P=new Float32Array(4096);{const r=rng(9);for(let i=0;i<4096;i++)P[i]=r()}
const h3=(x,y,z)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,1274126177)|0;h=Math.imul(h^h>>>13,1274126177);h^=h>>>16;return P[h&4095]};
const L=(a,b,t)=>a+(b-a)*t,S=t=>t*t*(3-2*t);
function n3(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),u=S(x-X),v=S(y-Y),w=S(z-Z);
 return L(L(L(h3(X,Y,Z),h3(X+1,Y,Z),u),L(h3(X,Y+1,Z),h3(X+1,Y+1,Z),u),v),L(L(h3(X,Y,Z+1),h3(X+1,Y,Z+1),u),L(h3(X,Y+1,Z+1),h3(X+1,Y+1,Z+1),u),v),w)}
function fbm(x,y,z,o=5){let a=.5,s=0;for(let i=0;i<o;i++){s+=a*n3(x,y,z);x*=2.03;y*=2.03;z*=2.03;a*=.5}return s}
// land mask from Natural Earth
const MW=4096,MH=2048;let mask;
function buildMask(){const c=document.createElement('canvas');c.width=MW;c.height=MH;const m=c.getContext('2d');m.fillStyle='#000';m.fillRect(0,0,MW,MH);m.fillStyle='#fff';
 const f=topojson.feature(LAND,LAND.objects.land);const fs=f.features||[f];
 for(const q of fs){const ps=q.geometry.type==='Polygon'?[q.geometry.coordinates]:q.geometry.coordinates;for(const p of ps){
  // unwrap longitudes so rings that cross the antimeridian do not smear across the map
  const rs=p.map(r=>{let off=0,pl=null;const o=r.map(([x,y])=>{if(pl!==null){if(x-pl>180)off-=360;else if(x-pl<-180)off+=360}pl=x;return[x+off,y]});const n=o.length-1;if(Math.abs(o[n][0]-o[0][0])>180){const py=o[0][1]<0?-90:90;o.push([o[n][0],py],[o[0][0],py])}return o});
  for(const sh of[-360,0,360]){m.beginPath();for(const r of rs){r.forEach((a,i)=>{const x=(a[0]+sh+180)/360*MW,y=(90-a[1])/180*MH;i?m.lineTo(x,y):m.moveTo(x,y)});m.closePath()}m.fill('evenodd')}}}
 mask=m.getImageData(0,0,MW,MH).data}
function earth(cx,cy,R,lon0,lat0,light=[-.55,.5,.67]){
 const pad=Math.ceil(R*1.12),x0=Math.max(0,Math.floor(cx-pad)),x1=Math.min(W,Math.ceil(cx+pad)),y0=Math.max(0,Math.floor(cy-pad)),y1=Math.min(H,Math.ceil(cy+pad));
 const im=g.getImageData(x0,y0,x1-x0,y1-y0),d=im.data;const cl=Math.cos(lat0),sl=Math.sin(lat0);
 const ln=Math.hypot(...light);const [lx,ly,lz]=light.map(v=>v/ln);
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=((y-y0)*(x1-x0)+x-x0)*4;const X=(x+.5-cx)/R,Y=-(y+.5-cy)/R,r2=X*X+Y*Y,r=Math.sqrt(r2);
  if(r>1){const a=Math.exp(-(r-1)*26)*Math.max(0,.25+.9*(X*lx+Y*ly)/r+.2);d[i]+=60*a;d[i+1]+=140*a;d[i+2]+=255*a;continue}
  const Z=Math.sqrt(1-r2);const y2=Y*cl+Z*sl,z2=-Y*sl+Z*cl;const lat=Math.asin(y2),lon=Math.atan2(X,z2)+lon0;
  let u=((lon/6.283185+.5)%1+1)%1,v=.5-lat/3.14159265;const mi=(Math.min(MH-1,v*MH|0)*MW+(u*MW|0))*4;const land=mask[mi]/255;
  const sx=Math.cos(lat)*Math.cos(lon),sz=Math.cos(lat)*Math.sin(lon),sy=y2;
  const t=fbm(sx*6+3,sy*6,sz*6,5),al=Math.abs(lat)*57.3;let c;
  if(land>.5){const dry=Math.max(0,1-Math.abs(al-23)/13)*(.65+t*.8);const gr=[46+50*t,78+44*t,34+20*t],sa=[196,160,104];c=gr.map((q,k)=>L(q,sa[k]*(.75+.45*t),Math.min(1,dry)));const ic=Math.min(1,Math.max(0,(al-62+t*14)/10));c=c.map(q=>L(q,238,ic))}
  else{c=[8+14*t,40+34*t,92+52*t];const ic=Math.min(1,Math.max(0,(al-80+t*18)/9));c=c.map(q=>L(q,232,ic))}
  const nl=X*lx+Y*ly+Z*lz;let di=Math.min(1,Math.max(0,nl*1.25+.06));
  if(land<=.5){const hz=lz+1,hh=Math.hypot(lx,ly,hz);const sp=Math.pow(Math.max(0,(X*lx+Y*ly+Z*hz)/hh),60);c=c.map(q=>q+70*sp)}
  const w=fbm(sx*3+7,sy*5+2,sz*3,3)*1.5;let k=fbm(sx*5+w,sy*8+w,sz*5+w,6);k=Math.min(1,Math.max(0,(k-.49)*5.2));c=c.map(q=>L(q,250,k*.93));
  const fr=Math.pow(1-Z,2.6);const aa=Math.min(1,(1-r)*R);
  const o=[c[0]*di+70*fr*(di+.12),c[1]*di+140*fr*(di+.12),c[2]*di+240*fr*(di+.12)];
  for(let j=0;j<3;j++)d[i+j]=L(d[i+j],Math.min(255,o[j]),aa)}
 g.putImageData(im,x0,y0)}
// spiral galaxy: additive float splats
function galaxy(ctx,CW,CH,cx,cy,R,tilt,rot,o={}){const {n=700000,seed=3,gain=1,roll=0}=o;const r=rng(seed);const B=new Float32Array(CW*CH*3);
 const ct=Math.cos(tilt),cr=Math.cos(roll),srl=Math.sin(roll);
 const put=(gx,gy,gz,c,a)=>{let x=gx*R,y=(gy*ct-gz*Math.sin(tilt))*R;const X=cx+x*cr-y*srl,Y=cy+x*srl+y*cr;const ix=Math.floor(X),iy=Math.floor(Y);if(ix<0||iy<0||ix>=CW-1||iy>=CH-1)return;const fx=X-ix,fy=Y-iy;
  for(const [dx,dy,w] of [[0,0,(1-fx)*(1-fy)],[1,0,fx*(1-fy)],[0,1,(1-fx)*fy],[1,1,fx*fy]]){const k=((iy+dy)*CW+ix+dx)*3;B[k]+=c[0]*a*w;B[k+1]+=c[1]*a*w;B[k+2]+=c[2]*a*w}};
 const pitch=.235,arm=(rad,k)=>Math.log(rad/.1)/pitch+k*Math.PI/2+rot;const A=gain*(R*R)/(n*.95);
 for(let i=0;i<n;i++){const q=r();
  if(q<.17){const rr=Math.abs(gauss(r))*.075,t=r()*6.283;const bx=Math.cos(t)*rr*1.7,by=Math.sin(t)*rr*.8,a=rot+.6;put(bx*Math.cos(a)-by*Math.sin(a),bx*Math.sin(a)+by*Math.cos(a),gauss(r)*.03,[1,.6,.26],A*.42)}
  else{let rad=-Math.log(1-r()*.965)*.3+.07;if(rad>1)continue;let t;const k=r()*4|0;const wd=.16+.25*rad;
   const inarm=r()<.78;t=inarm?arm(rad,k)+gauss(r)*wd*(k%2?1.25:.8):r()*6.283;
   const x=Math.cos(t)*rad,y=Math.sin(t)*rad;const cl=fbm(x*9+5,y*9+5,seed,4);if(r()>Math.min(1,cl*cl*4.2))continue;
   // dust lane on the inner edge
   if(inarm){}const da=((t-arm(rad,0))%(Math.PI/2)+Math.PI/2)%(Math.PI/2);if(da>1.2&&da<1.42&&rad>.14&&r()<.72)continue;
   const warm=Math.max(0,1-rad*2.3);let c=[L(.55,1,warm),L(.72,.74,warm),L(1,.42,warm)];if(inarm&&r()<.035)c=[1.9,.45,.75];put(x,y,gauss(r)*.012,c,A*(inarm?1.15:.6))}}
 // glow: blur pyramid by 2 box passes on a quarter buffer
 const qW=CW>>2,qH=CH>>2;let Q=new Float32Array(qW*qH*3);for(let y=0;y<qH*4;y++)for(let x=0;x<qW*4;x++){const a=(y*CW+x)*3,b=((y>>2)*qW+(x>>2))*3;for(let j=0;j<3;j++)Q[b+j]+=B[a+j]/16}
 const box=(src,rad)=>{for(const hor of[1,0]){const d=new Float32Array(src.length);const N=hor?qW:qH,M=hor?qH:qW,st=hor?3:qW*3,ln=hor?qW*3:3;for(let m=0;m<M;m++)for(let j=0;j<3;j++){let s=0;const b=m*ln+j;for(let i=-rad;i<=rad;i++)s+=src[b+Math.min(N-1,Math.max(0,i))*st];for(let i=0;i<N;i++){d[b+i*st]=s/(2*rad+1);s+=src[b+Math.min(N-1,i+rad+1)*st]-src[b+Math.max(0,i-rad)*st]}}src=d}return src};
 const s=R/500;const G1=box(box(Q,Math.max(1,Math.round(3*s))),Math.max(1,Math.round(3*s))),G2=box(box(Q,Math.max(2,Math.round(16*s))),Math.max(2,Math.round(16*s)));
 const im=ctx.getImageData(0,0,CW,CH),d=im.data;const smp=(G,x,y,j)=>{const X=Math.min(qW-1.01,Math.max(0,x/4-.5)),Y=Math.min(qH-1.01,Math.max(0,y/4-.5)),a=X|0,b=Y|0,u=X-a,v=Y-b,k=(b*qW+a)*3+j;return L(L(G[k],G[k+3],u),L(G[k+qW*3],G[k+qW*3+3],u),v)};
 for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){const k=y*CW+x;for(let j=0;j<3;j++){let v=B[k*3+j]*.3+smp(G1,x,y,j)*.62+smp(G2,x,y,j)*.3;v=v/(1+v*.42);d[k*4+j]=255*(1-(1-d[k*4+j]/255)*Math.exp(-v*1.9))}}
 ctx.putImageData(im,0,0)}
function stars(ctx,n,seed,w=W,h=H,al=1){const r=rng(seed);for(let i=0;i<n;i++){const m=Math.pow(r(),5);const c=['#cfe0ff','#fff','#ffe9cf'][r()*3|0];ctx.globalAlpha=al*(.25+.75*m);ctx.fillStyle=c;const s=.5+m*1.7;ctx.beginPath();ctx.arc(r()*w,r()*h,s,0,7);ctx.fill()}ctx.globalAlpha=1}
function txt(ctx,s,x,y,font,col,al='center'){ctx.direction='rtl';ctx.textAlign=al;ctx.textBaseline='alphabetic';ctx.font=font;ctx.fillStyle=col;ctx.fillText(s,x,y)}
function A(){ // continuous pull-back
 g.fillStyle='#04060d';g.fillRect(0,0,W,H);stars(g,700,5);galaxy(g,W,H,540,930,560,.95,.5,{roll:-.32,n:1600000,gain:1.25});
 const sx=716,sy=1040;g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(sx,sy,20,0,7);g.stroke();g.beginPath();g.moveTo(sx,sy+20);g.lineTo(sx,1330);g.stroke();g.fillStyle='#ffd27a';g.beginPath();g.arc(sx,sy,5,0,7);g.fill();
 txt(g,'الشمس والأرض هنا',sx,1392,'600 54px Kufi','#fff');
 txt(g,'مجرّتنا',540,300,'700 150px Kufi','#fff');txt(g,'درب التبانة',540,392,'500 60px Kufi','#a9bdec');
 txt(g,'عرضها أكثر من 100,000 سنة ضوئية',540,1625,'600 58px Kufi','#ffd9a0')}
function B(){ // familiar-object scale
 const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#0d2b3a');gr.addColorStop(1,'#061019');g.fillStyle=gr;g.fillRect(0,0,W,H);stars(g,170,8,W,1100,.6);
 earth(540,820,335,.35,.42);
 // lens target on Tunisia
 const lon=.17-.35,lat=.59;const cl=Math.cos(.42),sl=Math.sin(.42),X=Math.cos(lat)*Math.sin(lon),y2=Math.sin(lat),z2=Math.cos(lat)*Math.cos(lon);const px=540+335*X,py=820-335*(y2*cl-z2*sl);
 const lx=540,ly=1395,lr=285;g.fillStyle='rgba(255,196,61,.16)';g.beginPath();g.moveTo(px-3,py);g.lineTo(lx-lr*.985,ly-50);g.lineTo(lx+lr*.985,ly-50);g.lineTo(px+3,py);g.fill();
 g.fillStyle='#ffc43d';g.beginPath();g.arc(px,py,9,0,7);g.fill();
 g.save();g.beginPath();g.arc(lx,ly,lr,0,7);g.fillStyle='#f3e7cf';g.fill();g.clip();g.fillStyle='#d9c6a0';g.fillRect(lx-lr,ly+118,2*lr,300);g.fillStyle='#5b5a58';g.fillRect(lx-lr,ly+138,2*lr,90);g.fillStyle='#f3e7cf';for(let i=0;i<6;i++)g.fillRect(lx-270+i*100,ly+178,56,7);
 // bus side view
 const bx=lx-205,by=ly+10,bw=410,bh=128;g.fillStyle='#e8452c';g.beginPath();g.roundRect(bx,by,bw,bh,[22,30,10,10]);g.fill();g.fillStyle='#b83220';g.fillRect(bx,by+92,bw,12);g.fillStyle='#173543';for(let i=0;i<5;i++){g.beginPath();g.roundRect(bx+20+i*62,by+20,52,50,6);g.fill()}g.beginPath();g.roundRect(bx+336,by+20,60,62,[6,20,6,6]);g.fill();
 for(const w of[84,322]){g.fillStyle='#1b1b1d';g.beginPath();g.arc(bx+w,by+bh,32,0,7);g.fill();g.fillStyle='#c9c4ba';g.beginPath();g.arc(bx+w,by+bh,14,0,7);g.fill()}
 g.restore();
 const gc=document.createElement('canvas');gc.width=460;gc.height=240;const gg=gc.getContext('2d');gg.fillStyle='#000';gg.fillRect(0,0,460,240);galaxy(gg,460,240,230,120,205,1.12,.4,{n:420000,gain:1.2});
 g.save();g.beginPath();g.arc(lx,ly,lr,0,7);g.clip();g.fillStyle='#0b1a26';g.fillRect(lx-lr,ly-lr,2*lr,lr-22);g.globalCompositeOperation='lighter';g.drawImage(gc,lx-230,ly-252);g.restore();
 g.strokeStyle='#ffc43d';g.lineWidth=9;g.beginPath();g.arc(lx,ly,lr,0,7);g.stroke();
 txt(g,'لو صغّرنا الكون المرئي',540,220,'86px Lale','#fff');txt(g,'إلى حجم الأرض',540,325,'86px Lale','#ffc43d');
 txt(g,'لصارت مجرّتنا بطول حافلة: 14 مترًا',540,1800,'66px Lale','#fff')}
function C(){ // notebook: every page becomes one dot on the next page
 g.fillStyle='#f1ead9';g.fillRect(0,0,W,H);const r=rng(21);
 g.strokeStyle='rgba(66,118,170,.22)';g.lineWidth=2;for(let y=150;y<H;y+=62){g.beginPath();g.moveTo(0,y);g.lineTo(W,y+r()*2);g.stroke()}g.strokeStyle='rgba(205,70,60,.4)';g.lineWidth=3;g.beginPath();g.moveTo(965,0);g.lineTo(962,H);g.stroke();
 const ink='#1d2b53';const wob=(pts,w,col)=>{g.strokeStyle=col;g.lineCap=g.lineJoin='round';for(let p=0;p<2;p++){g.lineWidth=w*(p?.55:1);g.beginPath();pts.forEach(([x,y],i)=>{const X=x+gauss(r)*w*.22,Y=y+gauss(r)*w*.22;i?g.lineTo(X,Y):g.moveTo(X,Y)});g.stroke()}};
 const spiral=(cx,cy,R,sq,ro,w,col,dots)=>{for(let k=0;k<2;k++){const p=[];for(let t=0;t<9.2;t+=.22){const q=R*Math.pow(t/9.2,1.15),a=t*.95+k*Math.PI,x=Math.cos(a)*q,y=Math.sin(a)*q*sq;p.push([cx+x*Math.cos(ro)-y*Math.sin(ro),cy+x*Math.sin(ro)+y*Math.cos(ro)])}wob(p,w,col)}
  g.fillStyle=col;for(let i=0;i<dots;i++){const a=r()*6.28,q=R*(.25+.85*r()),x=Math.cos(a)*q,y=Math.sin(a)*q*sq;g.beginPath();g.arc(cx+x*Math.cos(ro)-y*Math.sin(ro),cy+x*Math.sin(ro)+y*Math.cos(ro),w*(.25+r()*.4),0,7);g.fill()}};
 const list=[];let tries=0;const me=[600,985,62];list.push(me);while(list.length<46&&tries++<9000){const R=34+Math.pow(r(),2.2)*120,x=60+r()*860,y=560+r()*1010;if(list.every(q=>Math.hypot(q[0]-x,q[1]-y)>(q[2]+R)*1.06+(q===me?58:0)))list.push([x,y,R])}
 list.slice(1).forEach(([x,y,R])=>{if(r()<.24){const p=[];const sq=.45+r()*.4,ro=r()*3;for(let t=0;t<6.6;t+=.25){const X=Math.cos(t)*R*.75,Y=Math.sin(t)*R*.75*sq;p.push([x+X*Math.cos(ro)-Y*Math.sin(ro),y+X*Math.sin(ro)+Y*Math.cos(ro)])}wob(p,3.2,ink);g.fillStyle=ink;for(let i=0;i<R*.5;i++){const a=r()*6.28,q=R*.62*Math.sqrt(r());g.beginPath();g.arc(x+Math.cos(a)*q*.9,y+Math.sin(a)*q*sq*.9,1.7,0,7);g.fill()}}else spiral(x,y,R*.92,.42+r()*.5,r()*3,3+R*.018,ink,R*.32|0)});
 const red='#d8372a';spiral(me[0],me[1],me[2],.72,.5,4.6,red,16);const c=[];for(let t=-.3;t<6.5;t+=.2)c.push([me[0]+Math.cos(t)*(102+t*2.2),me[1]+Math.sin(t)*(90+t*2)]);wob(c,7,red);
 g.save();g.translate(540,0);g.rotate(-.025);txt(g,'الصفحة الثالثة: المجرّات',0,285,'700 84px Marhey',ink);txt(g,'كل دوّامة فيها مئات المليارات من النجوم',0,400,'500 48px Marhey',ink);g.restore();
 g.save();g.translate(540,1720);g.rotate(-.02);txt(g,'ونحن هنا، داخل واحدة فقط',0,0,'700 74px Marhey',red);g.restore()}
window.run=async k=>{await Promise.all(['700 80px Kufi','80px Lale','700 80px Marhey'].map(f=>document.fonts.load(f,'مجرة 14')));if(!mask)buildMask();({A,B,C})[k]();return 1};
