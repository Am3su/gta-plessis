// Façades modernes : cellules (fenêtres, portes, balcons) dessinées une fois, puis assemblées au pixel sur chaque mur
import * as T from 'three';
import {rnd,U} from './monde.js';
export const RT=(()=>{const a=new Uint8Array(4096);for(let i=0;i<4096;i++)a[i]=Math.floor(rnd(i+1.37)*256);return a})();
export const hs=(x,y,s)=>RT[(((y*7+s*11)&63)<<6)|((x+s*5)&63)]/255;
const grain=(c,N,n,a,s=0)=>{for(let i=0;i<n;i++){const v=rnd(i+s)>.5?255:0;c.fillStyle=`rgba(${v},${v},${v},${a})`;const d=1+rnd(i+s+.2)*N/170;c.fillRect(rnd(i+s+.4)*N,rnd(i+s+.7)*N,d,d)}};
function cellules(N){const L=[],mk=f=>{const a=document.createElement('canvas'),b=document.createElement('canvas');a.width=a.height=b.width=b.height=N;const c=a.getContext('2d',{willReadFrequently:true}),m=b.getContext('2d',{willReadFrequently:true});c.fillStyle='#f4f3f0';c.fillRect(0,0,N,N);m.fillStyle='#f00';m.fillRect(0,0,N,N);c.save();m.save();c.scale(N,N);m.scale(N,N);f(c,m);c.restore();m.restore();L.push([c.getImageData(0,0,N,N).data,m.getImageData(0,0,N,N).data])};
 const R=(c,m,x,y,w,h,col,mc)=>{c.fillStyle=col;c.fillRect(x,y,w,h);if(mc){m.fillStyle=mc;m.fillRect(x,y,w,h)}};
 const ombre=(c,x,y,w,h,a,b)=>{const g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,`rgba(20,22,28,${a})`);g.addColorStop(1,`rgba(20,22,28,${b})`);c.fillStyle=g;c.fillRect(x,y,w,h)};
 // vitre : reflet, rideaux, profondeur
 const vitre=(c,m,x,y,w,h,rid=1,k=0)=>{const g=c.createLinearGradient(x,y,x+w*.6,y+h);g.addColorStop(0,'#7f95a6');g.addColorStop(.38,'#4b5d6c');g.addColorStop(.42,'#2c3a45');g.addColorStop(1,'#1d272f');R(c,m,x,y,w,h,g,'#00f');if(rid==1){c.fillStyle='rgba(238,236,230,.62)';const q=w*.24;for(const X of[x,x+w-q]){c.fillRect(X,y,q,h);c.fillStyle='rgba(120,120,125,.2)';for(let i=0;i<4;i++)c.fillRect(X+q*(i+.3)/4,y,q*.09,h);c.fillStyle='rgba(238,236,230,.62)'}}else if(rid==2){c.fillStyle='rgba(240,239,234,.55)';c.fillRect(x,y,w,h*.55);for(let i=0;i<9;i++){c.fillStyle='rgba(110,112,118,.22)';c.fillRect(x,y+h*.06*i,w,h*.012)}}ombre(c,x,y,w,h*.16,.5,0);c.fillStyle='rgba(255,255,255,.10)';c.beginPath();c.moveTo(x+w*.1,y+h);c.lineTo(x+w*.45,y);c.lineTo(x+w*.62,y);c.lineTo(x+w*.27,y+h);c.fill()};
 // baie complète : tableau en retrait, dormant, vantaux, appui
 const baie=(c,m,x,y,w,h,o={})=>{const{cad='#f7f7f5',v=2,rid=1,ap=1,enc=0,rou=0,croi=0}=o;if(enc){R(c,m,x-enc,y-enc,w+2*enc,h+enc*1.6,'#efece4','#300');}R(c,m,x-.004,y-.004,w+.008,h+.008,'#3b3e42','#000');const e=.014;R(c,m,x+e*.5,y+.02,w-e,h-.02,cad,'#000');const f=.017,ih=h-.02-2*f;let y0=y+.02+f,H=ih;if(rou){const q=ih*rou;R(c,m,x+f,y0,w-2*f,q,cad=='#f7f7f5'?'#e9e8e4':'#53575c','#000');for(let i=0;i<q/.018;i++){c.fillStyle='rgba(0,0,0,.13)';c.fillRect(x+f,y0+i*.018,w-2*f,.004)}y0+=q;H-=q}const vw=(w-e-f*(v+1)-.004)/v;for(let i=0;i<v&&H>.02;i++){const X=x+e*.5+f+i*(vw+f)+.002;vitre(c,m,X,y0,vw,H,rid,i);if(croi){for(let k=1;k<croi;k++)R(c,m,X,y0+H*k/croi-.004,vw,.008,cad,'#000')}c.strokeStyle='rgba(0,0,0,.28)';c.lineWidth=.003;c.strokeRect(X,y0,vw,H)}ombre(c,x,y,w,.05,.55,0);if(ap){R(c,m,x-.025,y+h,w+.05,.026,'#dcd8cf','#200');ombre(c,x-.02,y+h+.026,w+.04,.035,.34,0)}};
 const volets=(c,m,x,y,w,h)=>{for(const X of[x,1]){}};
 const volet=(c,m,x,y,w,h,g)=>{R(c,m,x,y,w,h,'#e6e6e6','#0f0');for(let i=0;i<h/.02;i++){c.fillStyle='rgba(0,0,0,.2)';c.fillRect(x+w*.1,y+.012+i*.02,w*.8,.007);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(x+w*.1,y+.019+i*.02,w*.8,.003)}c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=.004;c.strokeRect(x,y,w,h);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x+w,y+.012,.012,h)};
 const garde=(c,m,x,y,w,h)=>{c.fillStyle='#2b2f34';c.fillRect(x,y,w,.014);c.fillRect(x,y+h-.012,w,.01);for(let i=0;i<=w/.028;i++)c.fillRect(x+i*.028,y,.006,h);m.fillStyle='#000';m.fillRect(x,y,w,.014)};
 mk(()=>{});//0 mur
 mk((c,m)=>{baie(c,m,.33,.2,.34,.47,{croi:0});volet(c,m,.155,.195,.17,.485);volet(c,m,.675,.195,.17,.485)});//1 volets battants
 mk((c,m)=>{baie(c,m,.28,.2,.44,.47,{rou:.22,cad:'#f7f7f5'})});//2 volet roulant
 mk((c,m)=>{baie(c,m,.41,.2,.18,.26,{v:1,rid:2})});//3 petite
 mk((c,m)=>{R(c,m,.3,.2,.4,.8,'#e6e2d8','#300');R(c,m,.335,.235,.33,.765,'#2e3338','#000');R(c,m,.35,.25,.3,.75,'#f0f0f0','#0f0');for(let i=0;i<3;i++){c.fillStyle='rgba(0,0,0,.12)';c.fillRect(.385,.56+i*.14,.23,.1);c.fillStyle='rgba(255,255,255,.4)';c.fillRect(.385,.655+i*.14,.23,.005)}vitre(c,m,.42,.29,.16,.2,2);c.fillStyle='#c9ccd0';c.fillRect(.61,.6,.012,.09);ombre(c,.335,.235,.33,.05,.5,0);R(c,m,.24,.175,.52,.028,'#53585d','#000');ombre(c,.24,.203,.52,.05,.35,0);c.fillStyle='#fff4d2';c.fillRect(.76,.33,.035,.06);R(c,m,.27,.965,.46,.035,'#b9b5ad','#000')});//4 entrée
 mk((c,m)=>{R(c,m,.09,.2,.82,.8,'#e6e2d8','#300');R(c,m,.12,.235,.76,.765,'#2d3035','#000');R(c,m,.13,.245,.74,.755,'#efefef','#0f0');for(let i=1;i<5;i++){c.fillStyle='rgba(0,0,0,.24)';c.fillRect(.13,.245+i*.151,.74,.008);c.fillStyle='rgba(255,255,255,.5)';c.fillRect(.13,.253+i*.151,.74,.004)}for(let i=0;i<40;i++){c.fillStyle='rgba(0,0,0,.035)';c.fillRect(.13,.25+i*.0188,.74,.006)}ombre(c,.12,.235,.76,.07,.5,0)});//5 garage
 mk((c,m)=>{baie(c,m,.31,.13,.38,.76,{ap:0,rid:1});garde(c,m,.29,.52,.42,.37);R(c,m,.28,.89,.44,.02,'#d8d5cd','#200')});//6 porte-fenêtre
 mk((c,m)=>{baie(c,m,.15,.13,.7,.87,{ap:0,v:3,rid:1,cad:'#f1f1ef'});ombre(c,.05,0,.9,.14,.32,.05)});//7 baie de balcon
 mk((c,m)=>{R(c,m,.1,.17,.8,.56,'#d9d9d9','#080');baie(c,m,.12,.19,.52,.5,{v:3,rid:2,cad:'#4a4f55'});R(c,m,.66,.19,.22,.5,'#c9ccce','#050');for(let i=0;i<7;i++){c.fillStyle='rgba(0,0,0,.12)';c.fillRect(.66+i*.032,.19,.006,.5)}});//8 fenêtre moderne
 mk((c,m)=>{R(c,m,.06,.1,.88,.9,'#2f3439','#000');vitre(c,m,.09,.14,.25,.86,0);vitre(c,m,.36,.14,.28,.86,0);vitre(c,m,.66,.14,.25,.86,0);c.fillStyle='rgba(255,226,170,.28)';c.fillRect(.09,.14,.82,.5);R(c,m,.0,.06,1,.05,'#565c62','#000');ombre(c,0,.11,1,.07,.4,0);c.fillStyle='#d5d8db';c.fillRect(.61,.5,.014,.22);R(c,m,.95,.45,.035,.13,'#a9adb2','#000')});//9 hall
 mk((c,m)=>{R(c,m,0,.16,1,.62,'#3a3f45','#000');for(let i=0;i<2;i++)vitre(c,m,.02+i*.49,.19,.465,.56,i?0:2);ombre(c,0,.16,1,.05,.5,0)});//10 bureaux
 mk((c,m)=>{for(let i=0;i<20;i++){c.fillStyle='rgba(0,0,0,.13)';c.fillRect(i*.05,0,.014,1);c.fillStyle='rgba(255,255,255,.4)';c.fillRect(i*.05+.02,0,.008,1)}});//11 bardage
 mk((c,m)=>{for(let i=0;i<20;i++){c.fillStyle='rgba(0,0,0,.13)';c.fillRect(i*.05,0,.014,1)}R(c,m,.1,.12,.8,.88,'#cfd3d6','#0a0');for(let i=1;i<9;i++){c.fillStyle='rgba(0,0,0,.2)';c.fillRect(.1,.12+i*.098,.8,.008)}vitre(c,m,.2,.42,.6,.07,0);ombre(c,.1,.12,.8,.06,.5,0)});//12 quai
 mk((c,m)=>{const ar=(g,x,y,w,h)=>{g.beginPath();g.moveTo(x,y+h);g.lineTo(x,y+w/2);g.arc(x+w/2,y+w/2,w/2,Math.PI,0);g.lineTo(x+w,y+h);g.closePath();g.fill()};c.fillStyle='#dcd6c8';m.fillStyle='#400';ar(c,.3,.06,.4,.8);ar(m,.3,.06,.4,.8);const g=c.createLinearGradient(0,.1,.4,.8);g.addColorStop(0,'#55606b');g.addColorStop(1,'#1c2228');c.fillStyle=g;m.fillStyle='#00f';ar(c,.35,.11,.3,.72);ar(m,.35,.11,.3,.72);c.fillStyle='#2a2d31';for(let i=1;i<3;i++)c.fillRect(.35+i*.1-.004,.12,.008,.71);for(let i=1;i<7;i++)c.fillRect(.35,.13+i*.1,.3,.006);R(c,m,.27,.86,.46,.03,'#cfc9ba','#300')});//13 arc
 mk((c,m)=>{R(c,m,.27,.15,.46,.06,'#a5523a','#000');for(let i=0;i<9;i++){c.fillStyle='rgba(255,240,220,.35)';c.fillRect(.27+i*.051,.15,.005,.06)}baie(c,m,.31,.21,.38,.47,{croi:3,rid:1});volet(c,m,.145,.205,.16,.485);volet(c,m,.695,.205,.16,.485)});//14 ancienne
 mk((c,m)=>{baie(c,m,.28,.2,.44,.47,{rou:1})});//15 fermée
 return L}
function motifs(N){const L=[],mk=f=>{const a=document.createElement('canvas');a.width=a.height=N;const c=a.getContext('2d',{willReadFrequently:true});c.fillStyle='#fff';c.fillRect(0,0,N,N);f(c);L.push(c.getImageData(0,0,N,N).data)};
 mk(c=>{c.fillStyle='#ececec';c.fillRect(0,0,N,N);grain(c,N,9000,.06,3)});// enduit gratté
 mk(c=>{c.fillStyle='#cdc6bb';c.fillRect(0,0,N,N);const h=N/20,w=N/8;for(let j=0;j<20;j++)for(let i=-1;i<9;i++){const v=rnd(i*3.1+j*7.7);c.fillStyle=`rgb(${168+v*50|0},${92+v*34|0},${68+v*26|0})`;c.fillRect(i*w+(j%2)*w/2+1,j*h+1,w-2,h-2)}grain(c,N,4000,.07,9)});// brique
 mk(c=>{c.fillStyle='#c9bda5';c.fillRect(0,0,N,N);for(let i=0;i<230;i++){const x=rnd(i)*N,y=rnd(i+.5)*N,r=N*(.028+.03*rnd(i+.3)),v=rnd(i+.8);for(const[a,b]of[[0,0],[N,0],[-N,0],[0,N],[0,-N]]){c.beginPath();for(let k=0;k<7;k++){const t=k/7*6.28,q=r*(.75+.35*rnd(i*7+k));c[k?'lineTo':'moveTo'](x+a+Math.cos(t)*q*1.3,y+b+Math.sin(t)*q)}c.closePath();c.fillStyle=`rgb(${176+v*44|0},${140+v*38|0},${96+v*34|0})`;c.fill();c.strokeStyle='rgba(90,70,45,.45)';c.lineWidth=1.3;c.stroke()}}grain(c,N,5000,.08,4)});// meulière
 mk(c=>{for(let i=0;i<16;i++){const x=i*N/16;c.fillStyle='rgba(0,0,0,.1)';c.fillRect(x,0,N/50,N);c.fillStyle='rgba(0,0,0,.04)';c.fillRect(x+N/50,0,N/40,N)}});// bardage
 mk(c=>{c.fillStyle='#e6e6e4';c.fillRect(0,0,N,N);grain(c,N,6000,.05,6);c.fillStyle='rgba(0,0,0,.16)';c.fillRect(0,0,N,2);c.fillRect(0,0,2,N)});// béton
 mk(c=>{const h=N/6;for(let j=0;j<6;j++)for(let i=-1;i<4;i++){const v=rnd(i*5+j*3)*22|0;c.fillStyle=`rgb(${222+v},${214+v},${198+v})`;c.fillRect(i*N/3+(j%2)*N/6+1,j*h+1,N/3-2,h-2)}grain(c,N,7000,.06,8)});// pierre de taille
 return L}
const pile=(L,N,an,srgb)=>{const d=new Uint8Array(N*N*4*L.length);L.forEach((s,k)=>{for(let y=0;y<N;y++)d.set(s.subarray((N-1-y)*N*4,(N-y)*N*4),(k*N+y)*N*4)});const t=new T.DataArrayTexture(d,N,N,L.length);t.format=T.RGBAFormat;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=an;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t};
export function matiere(petit){const N=petit?256:512,c=cellules(N),an=petit?4:8;const tC=pile(c.map(a=>a[0]),N,an,1),tM=pile(c.map(a=>a[1]),N,an,0);const mo=motifs(256),tP=pile(mo,256,an,1);tP.wrapS=tP.wrapT=T.RepeatWrapping;const tR=new T.DataTexture(RT,64,64,T.RedFormat);tR.minFilter=tR.magFilter=T.NearestFilter;tR.unpackAlignment=1;tR.needsUpdate=true;
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tC:{value:tC},tM:{value:tM},tP:{value:tP},tR:{value:tR},uN:U.nuit,uH:U.hor,uZ:U.zen});
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 cu;attribute vec4 aW;attribute vec4 aF;varying vec2 vC;varying vec4 vW;varying vec4 vF;varying vec3 vN0;').replace('#include <begin_vertex>','#include <begin_vertex>\nvC=cu;vW=aW;vF=aF;vN0=normal;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
precision highp sampler2DArray;uniform sampler2DArray tC,tM,tP;uniform sampler2D tR;uniform float uN;uniform vec3 uH,uZ;varying vec2 vC;varying vec4 vW;varying vec4 vF;varying vec3 vN0;
float hs(int x,int y,int s){return texelFetch(tR,ivec2((x+s*5)&63,(y*7+s*11)&63),0).r;}
vec3 teinte(int s){float h=hs(3,5,s);return h<.2?vec3(.86,.87,.86):h<.36?vec3(.13,.15,.17):h<.5?vec3(.35,.43,.47):h<.62?vec3(.19,.30,.36):h<.74?vec3(.28,.10,.09):h<.86?vec3(.17,.27,.18):vec3(.33,.22,.14);}`)
 .replace('#include <color_fragment>',`
float lit=0.;{int st=int(vW.z+.5),sd=int(vW.w+.5);float nb=floor(vW.x+.5),nf=floor(vW.y+.5);vec2 mt=vec2(vC.x/max(nb,1.)*vF.x,vC.y/max(nf,1.)*vF.y);if(nb<.5)mt=vC;
 int pa=st==2?(hs(1,1,sd)<.5?1:2):st==5?4:st==6?3:st==8?5:0;vec3 pt=texture(tP,vec3(mt*(pa==5?.42:pa==4?.33:.62),float(pa))).rgb;vec3 mur=(pa==1||pa==2)?pt*(.62+.38*vColor):vColor*pt;
 int la=0;ivec2 c=ivec2(floor(vC));vec2 f=fract(vC);if(nb>.5&&vC.y<nf&&vC.y>=0.){float h=hs(c.x,c.y,sd),hb=hs(c.x,3,sd);bool rc=c.y==0;int dr=int(floor(vF.z+.5)),ga=int(floor(vF.w+.5));
  if(st<3){la=h<.14?0:h<.27?3:st==0?(h>.93?15:1):st==1?(h>.9?15:2):14;if(rc){if(c.x==dr)la=4;else if(c.x==ga)la=5;}}
  else if(st==3){la=hb<.16?0:hb<.45?6:hb<.8?7:2;if(rc)la=c.x==dr?9:hb<.45?2:hb<.7?15:0;}
  else if(st==4){la=hb<.5?8:hb<.85?7:3;if(rc)la=c.x==dr?9:hb<.4?8:hb<.6?5:0;}
  else if(st==5){la=rc&&c.x==dr?9:10;}
  else if(st==6){la=rc&&h<.3?12:11;}
  else if(st==7){la=c.x==ga?5:h<.25?3:0;}
  else if(st==8)la=rc&&h<.75?13:0;}
 vec2 dx=dFdx(vC),dy=dFdy(vC);vec3 q=vec3(f,float(la));vec3 tc=textureGrad(tC,q,dx,dy).rgb,tm=textureGrad(tM,q,dx,dy).rgb;
 vec3 co=mix(tc,tc*mur*1.04,tm.r);co=mix(co,tc*teinte(sd+ (st==3?9:0)),tm.g);
 // salissure, soubassement, ombre sous toit et contact au sol
 float bas=mt.y;co*=mix(1.,.80,smoothstep(.42,.40,bas)*tm.r*step(float(st),7.5)*step(.5,nb));co*=.62+.38*smoothstep(-.1,1.1,bas);if(nb>.5)co*=.74+.26*smoothstep(0.,.5,vF.y-mt.y+ (vC.y>nf?9.:0.));
 // reflet du ciel dans les vitres
 vec3 vv=normalize(vViewPosition);vec3 n=normalize(vNormal);if(!gl_FrontFacing)n=-n;vec3 r=reflect(-vv,n);float ry=dot(r,vec3(viewMatrix[1][0],viewMatrix[1][1],viewMatrix[1][2]));float fr=.14+.7*pow(1.-max(0.,dot(vv,n)),3.);vec3 ciel=mix(uH*.72,uZ,smoothstep(0.,.55,ry))*step(-.15,ry);co=mix(co,ciel,tm.b*fr*(1.-uN*.6));
 float al=step(.52,hs(c.x+7,c.y+3,sd));lit=tm.b*al*uN*step(.5,nb);
 diffuseColor.rgb=co;}`).replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(1.,.72,.38)*lit*.85;')};m.customProgramCacheKey=()=>'facade1';return m}
