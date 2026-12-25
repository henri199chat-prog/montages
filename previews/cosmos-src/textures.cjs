// Pre-bakes the code-drawn textures used by video/src/cosmos (Earth map, clouds, galaxy, galaxy sprites).
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+__dirname+'/frames.html');
const out=path.join(__dirname,'../../video/public/cosmos');fs.mkdirSync(out,{recursive:true});
const res=await p.evaluate(()=>{buildMask();const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};const o={};
 { // equirect Earth colour, no lighting
  const w=4096,h=2048,c=mk(w,h),x=c.getContext('2d'),im=x.createImageData(w,h),d=im.data;
  for(let j=0;j<h;j++){const lat=(.5-(j+.5)/h)*Math.PI,cl=Math.cos(lat),sy=Math.sin(lat),al=Math.abs(lat)*57.3;for(let i=0;i<w;i++){const lon=((i+.5)/w-.5)*2*Math.PI,sx=cl*Math.cos(lon),sz=cl*Math.sin(lon);const land=mask[(j*MW+i)*4]/255;const t=fbm(sx*6+3,sy*6+9,sz*6+4,5),t2=fbm(sx*22+3,sy*22+9,sz*22+4,3);let k;
   if(land>.02){const dry=Math.max(0,1-Math.abs(al-23)/13)*(.65+t*.8);const gr=[36+56*t+18*t2,70+44*t+16*t2,28+22*t],sa=[204,166,108];k=gr.map((q,n)=>L(q,sa[n]*(.7+.4*t+.2*t2),Math.min(1,dry)));const ic=Math.min(1,Math.max(0,(al-62+t*14)/10));k=k.map(q=>L(q,238,ic));if(land<1)k=k.map((q,n)=>L([12,58,110][n],q,land))}
   else{k=[7+14*t,36+36*t,88+56*t];const ic=Math.min(1,Math.max(0,(al-80+t*18)/9));k=k.map(q=>L(q,232,ic))}
   const m=(j*w+i)*4;d[m]=k[0];d[m+1]=k[1];d[m+2]=k[2];d[m+3]=255}}x.putImageData(im,0,0);o.earth=c.toDataURL('image/jpeg',.9)}
 {const w=2048,h=1024,c=mk(w,h),x=c.getContext('2d'),im=x.createImageData(w,h),d=im.data;for(let j=0;j<h;j++){const lat=(.5-(j+.5)/h)*Math.PI,cl=Math.cos(lat),sy=Math.sin(lat);for(let i=0;i<w;i++){const lon=((i+.5)/w-.5)*2*Math.PI,sx=cl*Math.cos(lon)+5,sz=cl*Math.sin(lon)+5;const q=fbm(sx*3+7,sy*5+20,sz*3,3)*1.5;let k=fbm(sx*5+q,sy*8+q+20,sz*5+q,6);k=Math.min(1,Math.max(0,(k-.5)*5));const m=(j*w+i)*4;d[m]=d[m+1]=d[m+2]=255*k;d[m+3]=255}}x.putImageData(im,0,0);o.clouds=c.toDataURL('image/jpeg',.88)}
 {const c=mk(1600,1600),x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,1600,1600);galaxy(x,1600,1600,800,800,770,0,.5,{n:3200000,gain:1.15});o.galaxy=c.toDataURL('image/jpeg',.93)}
 { // 12 small galaxies, 4x3 atlas of 192px cells
  const c=mk(768,576),X=c.getContext('2d');X.fillStyle='#000';X.fillRect(0,0,768,576);const r=rng(4);for(let k=0;k<12;k++){const q=mk(192,192),x=q.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,192,192);
   if(k%4===3){x.translate(96,96);x.rotate(r()*3);x.scale(1,.5+.4*r());const gr=x.createRadialGradient(0,0,0,0,0,90);gr.addColorStop(0,'#fff3dc');gr.addColorStop(.12,'#f3c98d');gr.addColorStop(.4,'#5e4026');gr.addColorStop(1,'#000');x.fillStyle=gr;x.beginPath();x.arc(0,0,90,0,7);x.fill()}
   else{galaxy(x,192,192,96,96,84,.3+r()*1.05,r()*6,{n:120000,gain:1.3,seed:10+k,roll:r()*3});x.globalCompositeOperation='multiply';x.fillStyle=['#ffe6d8','#d4e4ff','#ffffff','#f6d9ff'][r()*4|0];x.fillRect(0,0,192,192)}
   X.drawImage(q,(k%4)*192,(k/4|0)*192)}o.sprites=c.toDataURL('image/jpeg',.92)}
 return o});
for(const k in res){const f=path.join(out,k+'.jpg');fs.writeFileSync(f,Buffer.from(res[k].split(',')[1],'base64'));console.log(k,fs.statSync(f).size)}await b.close()})()
