// Voitures : catalogue (puissance, 0 à 100, vitesse maxi, masse, dimensions constructeur), carrosserie galbée et tôle déformable.
// Formes génériques : aucune marque, calandre ou logo n'est copié.
import * as T from 'three';
import {W,hAt,canvas,rnd} from './monde.js';
import {poste} from './cockpit.js';
import {PETIT} from './rendu.js';
// n nom, e énergie, ch puissance, s 0-100, v vitesse maxi km/h, kg masse, L l H dimensions, f silhouette, w fréquence dans la rue, €: tarif de location dans le jeu
export const CAT={
 p208:{n:'Peugeot 208 Hybrid 145',e:'hybride',ch:145,s:8.1,v:210,kg:1200,L:4.06,l:1.75,H:1.43,f:'cit',w:10,p:40,sg:0},
 clio:{n:'Renault Clio E-Tech 160',e:'hybride',ch:160,s:8.3,v:180,kg:1300,L:4.12,l:1.77,H:1.45,f:'cit',w:10,p:42,sg:1},
 sandero:{n:'Dacia Sandero Hybrid 155',e:'hybride',ch:155,s:8.3,v:180,kg:1230,L:4.1,l:1.85,H:1.5,f:'cit',w:9,p:30,sg:2},
 p2008:{n:'Peugeot 2008 Hybrid 145',e:'hybride',ch:145,s:8.3,v:206,kg:1372,L:4.3,l:1.77,H:1.55,f:'suv',w:7,p:48,sg:0},
 p3008:{n:'Peugeot 3008 Hybrid 145',e:'hybride',ch:145,s:10.2,v:201,kg:1573,L:4.54,l:1.9,H:1.64,f:'suvc',w:5,p:60,sg:0},
 modely:{n:'Tesla Model Y Propulsion Grande Autonomie',e:'électrique',ch:308,s:5.6,v:201,kg:1976,L:4.79,l:1.92,H:1.62,f:'suvc',w:7,p:95,sg:3},
 r5:{n:'Renault 5 E-Tech 150',e:'électrique',ch:150,s:7.9,v:150,kg:1449,L:3.92,l:1.77,H:1.5,f:'r5',w:7,p:45,sg:4},
 twingo:{n:'Renault Twingo E-Tech 82',e:'électrique',ch:82,s:12.1,v:130,kg:1200,L:3.79,l:1.72,H:1.49,f:'mini',w:5,p:22,sg:5},
 c3:{n:'Citroën ë-C3 113',e:'électrique',ch:113,s:10.4,v:135,kg:1416,L:4.01,l:1.76,H:1.57,f:'cube',w:6,p:28,sg:6},
 duster:{n:'Dacia Duster Hybrid 155',e:'hybride',ch:155,s:9.4,v:180,kg:1400,L:4.34,l:1.81,H:1.65,f:'suv',w:6,p:46,sg:2},
 kangoo:{n:'Renault Grand Kangoo E-Tech 120',e:'électrique',ch:120,s:12.6,v:132,kg:2054,L:4.91,l:1.86,H:1.81,f:'van',w:4,p:36,sg:1},
 golf:{n:'Volkswagen Golf GTI 265',e:'essence',ch:265,s:5.9,v:250,kg:1454,L:4.29,l:1.79,H:1.47,f:'cit',w:3,p:110,sg:7},
 a290:{n:'Alpine A290 GTS 220',e:'électrique',ch:220,s:6.4,v:170,kg:1479,L:3.99,l:1.82,H:1.52,f:'r5',w:1.5,p:100,sg:4},
 a110:{n:'Alpine A110 252',e:'essence',ch:252,s:4.5,v:250,kg:1102,L:4.18,l:1.8,H:1.25,f:'gt',w:1,p:190,sg:4},
 m2:{n:'BMW M2 480',e:'essence',ch:480,s:4.0,v:250,kg:1730,L:4.58,l:1.89,H:1.4,f:'cou',w:.7,p:290,sg:3},
 p911:{n:'Porsche 911 Carrera 394',e:'essence',ch:394,s:4.1,v:294,kg:1520,L:4.54,l:1.85,H:1.3,f:'gt',w:.7,p:340,sg:8},
 police:{n:'Peugeot 3008 de police',e:'hybride',ch:195,s:7.8,v:220,kg:1905,L:4.54,l:1.9,H:1.64,f:'suvc',w:0,p:0,sg:0}};
// silhouettes en fractions : cowl, toit avant, toit arrière, base lunette, hauteurs de capot/ceinture, empattement, rayon de roue
const F={cit:{co:.235,rf:.03,rr:-.31,re:-.435,ho:.605,be:.655,wb:.63,r:.32},suv:{co:.24,rf:.05,rr:-.34,re:-.45,ho:.63,be:.67,wb:.61,r:.345},suvc:{co:.245,rf:.05,rr:-.27,re:-.445,ho:.61,be:.655,wb:.605,r:.355},r5:{co:.25,rf:.07,rr:-.35,re:-.455,ho:.61,be:.645,wb:.65,r:.335},mini:{co:.29,rf:.1,rr:-.36,re:-.465,ho:.63,be:.665,wb:.655,r:.31},cube:{co:.255,rf:.09,rr:-.37,re:-.465,ho:.655,be:.68,wb:.63,r:.33},van:{co:.3,rf:.14,rr:-.455,re:-.485,ho:.58,be:.62,wb:.625,r:.33,van:1},cou:{co:.19,rf:-.03,rr:-.22,re:-.385,ho:.6,be:.655,wb:.595,r:.345},gt:{co:.2,rf:.02,rr:-.14,re:-.4,ho:.585,be:.63,wb:.56,r:.34}};
const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const pl=(P,z)=>{for(let i=1;i<P.length;i++)if(z<=P[i][0]){const a=P[i-1],b=P[i];const t=(z-a[0])/(b[0]-a[0]||1);return mix(a[1],b[1],t)}return P[P.length-1][1]};
export const LUM={value:new T.Vector3(.25,.12,0)};
const GE={};function geo(k){if(GE[k])return GE[k];const a=coque(k,PETIT?72:132,PETIT?1:2),l=coque(k,40,1);a.g.lo=l.g;return GE[k]=a}
function coque(k,nz,DN){const c=CAT[k],f=F[c.f],L=c.L,b=L/2,w=c.l/2,H=c.H,co=f.co*L,rf=f.rf*L,rr=f.rr*L,re=f.re*L,ho=f.ho*H,be=f.be*H,wb=f.wb*L,r=f.r;const zf=wb/2+L*.012,zr=-wb/2+L*.012;
 const top=[[-b,.62*ho],[-b+.035,be*.86],[re-.02,be*1.0],[re+.03,be+.02],[mix(re,rr,.5),mix(be,H,.62)],[rr-.03,H-.035],[rr+.1,H-.008],[mix(rr,rf,.45),H],[rf-.08,H-.01],[rf+.05,H-.05],[mix(rf,co,.5),mix(H,ho+.1,.53)],[co-.03,ho+.1],[co+.06,ho+.055],[b-.34,ho-.02],[b-.12,ho-.1],[b-.035,ho-.2],[b,.44]];
 // lissage de la ligne
 const T0=z=>{let s=0,n=0;for(let d=-2;d<=2;d++){const g=3-Math.abs(d);s+=pl(top,Math.max(-b,Math.min(b,z+d*.03)))*g;n+=g}return s/n};
 const Z=[];for(let i=0;i<=nz;i++){const u=i/nz*2-1;Z.push(b*Math.sign(u)*(1-Math.pow(1-Math.abs(u),1.45)))}
 const plan=z=>{const e=Math.max(0,(Math.abs(z)-(b-.62))/.62);return 1-.13*Math.pow(e,2.6)};
 const P=[],A=[],I=[];const NS=17*DN-(DN-1);// demi-section
 for(const z of Z){const t=T0(z),hw=w*plan(z),y0=.2+.1*sm(b-.35,b,Math.abs(z));const cab=Math.max(0,t-be*1.0);const sec=[];const sh=Math.min(be-.02,t-.05);
  sec.push([hw*.9,y0]);sec.push([hw*.975,y0+.05]);sec.push([hw*.995,mix(y0,sh,.35)]);sec.push([hw,mix(y0,sh,.55)]);sec.push([hw*.992,mix(y0,sh,.78)]);sec.push([hw*.978,mix(y0,sh,.93)]);sec.push([hw*.955,sh]);
  if(cab>.03){const ti=f.van?.07:.2;for(const q of[.12,.35,.6,.82,.94])sec.push([hw*(.935-ti*Math.min(1,cab/.55)*Math.pow(q,1.15)),mix(sh+.02,t-.05,q)]);const rx=hw*(.935-ti*Math.min(1,cab/.55));sec.push([rx*.94,t-.028],[rx*.82,t-.01],[rx*.55,t+.004],[rx*.27,t+.01],[0,t+.012])}
  else{for(const[q,h]of[[.93,.012],[.88,.026],[.8,.036],[.7,.042],[.6,.047],[.48,.051],[.36,.054],[.24,.056],[.12,.0575],[0,.058]])sec.push([hw*q,sh+(t-sh)*Math.min(1,h/.05)])}
  if(DN>1){const q=[];for(let i=0;i<sec.length-1;i++){const a=sec[Math.max(0,i-1)],b=sec[i],c=sec[i+1],d=sec[Math.min(sec.length-1,i+2)];q.push(b);const an=Math.abs((c[0]-b[0])*(b[1]-a[1])-(c[1]-b[1])*(b[0]-a[0]))/(Math.hypot(c[0]-b[0],c[1]-b[1])*Math.hypot(b[0]-a[0],b[1]-a[1])+1e-6)<.75?1:0;q.push([0,1].map(j=>an?(-a[j]+9*b[j]+9*c[j]-d[j])/16:(b[j]+c[j])/2))}q.push(sec[sec.length-1]);sec.length=0;sec.push(...q)}
  // ailes : la tôle s'évase autour des roues
  for(const p of sec){if(p[0]<w*.7)continue;const da=Math.min(Math.hypot(z-zf,p[1]-r),Math.hypot(z-zr,p[1]-r))-r-.045;if(da>-.02&&da<.16)p[0]+=.017*sm(.16,.02,da)}
  for(let s=-1;s<=1;s+=2)for(let i=0;i<NS;i++){const[x,y]=sec[s<0?i:NS-1-i];P.push(-s*x*-1,y,z);A.push(t)}}
 const M=NS*2;for(let i=0;i<Z.length-1;i++)for(let j=0;j<M-1;j++){const a=i*M+j,q=a+M;I.push(a,q,a+1,a+1,q,q+1)}
 // fermeture des extrémités
 for(const[i,s]of[[0,1],[Z.length-1,-1]]){const o=P.length/3;P.push(0,.42,Z[i]);A.push(.5);for(let j=0;j<M-1;j++){const a=i*M+j;s>0?I.push(o,a,a+1):I.push(o,a+1,a)}}
 const Q=P.slice();for(let i=0;i<Q.length;i+=3){const z=P[i+2],x=Math.min(1,Math.abs(P[i])/w),v=z>0;const e=sm(b-(v?.95:.7),b,Math.abs(z));Q[i+2]=z-Math.sign(z)*(v?.3:.17)*Math.pow(x,2.6)*e;Q[i]=P[i]*(1-.035*e*x*sm(.75,.3,P[i+1]))}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(Q,3));g.setAttribute('aP',new T.Float32BufferAttribute(P.slice(),3));g.setAttribute('aT',new T.Float32BufferAttribute(A,1));g.setAttribute('aD',new T.BufferAttribute(new Float32Array(A.length),1));g.setIndex(I);g.computeVertexNormals();
 // vérifie le sens des faces
 {const n=g.attributes.normal;let s=0;for(let i=0;i<n.count;i++)s+=n.getX(i)*P[i*3];if(s<0){for(let i=0;i<I.length;i+=3){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}g.setIndex(I);g.computeVertexNormals()}}
 g.setAttribute('aN',g.attributes.normal.clone());
 return{g,u:{b,w,H,co,rf,rr,re,ho,be,zf,zr,r,van:f.van?1:0},zf,zr,r}}
// peinture, vitrages, phares et joints dessinés au pixel, selon la position d'origine de la tôle
const frag=`
varying vec3 vP;varying vec3 vN0;varying float vT;varying float vD;uniform vec4 U1,U2,U3;uniform vec4 U4;uniform vec3 uL;uniform vec3 uPo;uniform float uTr,uSa;
float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
float bx(vec2 p,vec2 a,vec2 b){vec2 h=(b-a)*.5,q=abs(p-(a+b)*.5);float r=min(.03,min(h.x,h.y)*.9);q-=h-r;return r-length(max(q,0.))-min(max(q.x,q.y),0.);}
float cr(vec2 p){vec2 i=floor(p);float m=9.,n=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 g=vec2(x,y);vec2 q=g+vec2(hh(i+g),hh(i+g+7.7))-fract(p);float d=dot(q,q);if(d<m){n=m;m=d;}else if(d<n)n=d;}return n-m;}`;
export function bodyMat(k,color,verre=0){const u=geo(k).u,c=CAT[k];const m=new T.MeshPhysicalMaterial(verre?{color,roughness:.02,metalness:0,side:T.FrontSide,transparent:true,depthWrite:false,envMapIntensity:1.6}:{color,roughness:.36,metalness:.35,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:1.25,side:T.DoubleSide});m.uTr={value:0};m.uPo={value:new T.Vector3()};m.pcl=[k,color,verre];m.uSa={value:.25+.75*Math.random()};
 m.onBeforeCompile=s=>{if(verre)s.fragmentShader='#define VITRE\n'+s.fragmentShader;Object.assign(s.uniforms,{uPo:m.uPo,uTr:m.uTr,uSa:m.uSa,U1:{value:new T.Vector4(u.b,u.w,u.H,u.co)},U2:{value:new T.Vector4(u.rf,u.rr,u.re,u.ho)},U3:{value:new T.Vector4(u.be,u.zf,u.zr,u.r)},U4:{value:new T.Vector4(c.sg,u.van,c.e=='électrique'?1:0,k=='police'?1:0)},uL:LUM});
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aP;attribute vec3 aN;attribute float aT;attribute float aD;varying vec3 vP;varying vec3 vN0;varying float vT;varying float vD;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=aP;vN0=aN;vT=aT;vD=aD;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+frag).replace('#include <color_fragment>',`#include <color_fragment>
float b=U1.x,wd=U1.y,H=U1.z,co=U1.w,rf=U2.x,rr=U2.y,re=U2.z,ho=U2.w,be=U3.x,sgn=U4.x;float x=abs(vP.x),y=vP.y,z=vP.z;vec3 n0=normalize(vN0);float sd=smoothstep(.52,.6,abs(n0.x));
float da=min(length(vec2(z-U3.y,y-U3.w)),length(vec2(z-U3.z,y-U3.w)));if(da<U3.w+.045&&x>wd*.55)discard;
// portières avant : ôtées de la caisse quand elles s'ouvrent, seules visibles sur le panneau mobile
if(uPo.x+uPo.y+abs(uPo.z)>.5){float yh=clamp((y-be)/(H-be),0.,1.),zav=mix(co-.13+.1*(min(y,be)-.5),rf+.05,yh);bool pt=x>wd*.50&&y>.335&&y<vT-.055&&z>mix(rf,rr,.46)&&z<zav;if(uPo.z==0.){if(pt&&((vP.x>0.&&uPo.x>.5)||(vP.x<0.&&uPo.y>.5)))discard;}else if(!pt||vP.x*uPo.z<0.)discard;}
float px=max(max(fwidth(vP.x),fwidth(vP.y)),fwidth(vP.z))*.75+1e-5;
#define SS(d) clamp((d)/px+.5,0.,1.)
vec3 pc=diffuseColor.rgb;float gl=0.,blk=0.,lamp=0.,rouge=0.,chr=0.,feu=0.,opt=0.,ht=0.;float fin=clamp(.009/px,0.,1.);float avc=smoothstep(b-.95,b-.5,z),arc=smoothstep(-b+.55,-b+.3,z);
// protections brutes, bas de caisse
bool bv=sgn==0.||sgn==2.||sgn==6.;if(bv&&x>wd*.6)blk=SS(U3.w+.09-da);blk=max(blk,SS((bv?.36:.29)-y));
// vitres latérales, cerclées de noir
float yb=be+.035,yt=vT-.085;float gs=min(y-yb,yt-y);float zb=mix(re,rr,.42)+.05,zf=co-.02;gs=min(gs,min(z-zb,zf-z));float bp=mix(rf,rr,.46);float cad=gs;gs=min(gs,abs(z-bp)-.035);if(U4.y>.5&&z<bp-.1)gs=min(gs,U4.z>.5?z-(rr+.25):-1.);
float ks=step(.5,sd);gl=SS(gs)*ks;float jo=SS(cad+.022)*ks*step(be,y)*step(y,vT-.05);blk=max(blk,jo*(1.-gl));if(ks>.5&&cad<-.02&&cad>-.034&&y<be+.03&&y>be-.01&&bv==false)chr=.8*fin;
// pare-brise et lunette
float wx=wd*.80-.1*(y-be);float ws=min(min(z-(rf+.05),(co-.035)-z),wx-x);if(sd<.5&&y>ho&&z>rf){gl=max(gl,SS(ws));blk=max(blk,SS(ws+.035)*(1.-SS(ws)));}
float rw=min(min(z-(re+.03),(rr-.06)-z),wx-.02-x);if(sd<.5&&y>be&&z<rr){gl=max(gl,SS(rw));blk=max(blk,SS(rw+.03)*(1.-SS(rw)));}
// joints de portes, capot, hayon
float ln=0.;if(sd>.5&&y>.34&&y<be+.03){float d1=abs(z-(co-.13+.1*(y-.5))),d2=abs(z-bp),d3=abs(z-(U3.z+U3.w+.02+max(0.,y-.55)*-.55));ln=max(ln,1.-smoothstep(.003,.003+px*1.5,min(d1,min(d2,d3))));}
if(sd<.55&&z>co&&z<b-.2){ln=max(ln,1.-smoothstep(.003,.003+px*1.5,abs(x-wd*.76)));}if(z>co&&y>ho-.25)ln=max(ln,1.-smoothstep(.003,.003+px*1.5,abs(z-(b-.2))));if(z<re&&y<be&&y>.52)ln=max(ln,1.-smoothstep(.003,.003+px*1.5,abs(x-wd*.74)));if(z<re+.02&&x<wd*.74)ln=max(ln,1.-smoothstep(.003,.003+px*1.5,abs(y-.52)));
// poignées affleurantes
if(sd>.5){float hd=max(bx(vec2(z,y),vec2(bp+.05,be-.115),vec2(bp+.23,be-.085)),bx(vec2(z,y),vec2(U3.z+U3.w+.04,be-.115),vec2(U3.z+U3.w+.2,be-.085)));ht+=.006*smoothstep(-.012,.012,hd);ln=max(ln,.7*(1.-smoothstep(.002,.002+px,abs(hd))));}
// galbes : arête d'épaule, creux de portière, nervures de capot
float fa=smoothstep(.0,.12,da-U3.w);ht+=ks*fa*(.011*smoothstep(.05,-.05,abs(y-(be-.09))-.012)-.013*exp(-pow((y-(.5+.05*z/b))/.075,2.)));if(z>co)ht+=.007*smoothstep(.05,0.,abs(x-wd*(.42+.18*(z-co)/(b-co))))*(1.-avc*.6);ht+=.012*smoothstep(.07,.0,abs(da-U3.w-.05))*ks;
// face avant
vec2 q=vec2(x,y-.11*(x/wd-.72));if(z>b-.62){float lt=-1.;float y1=ho-.13;
 if(sgn==0.)lt=max(bx(q,vec2(wd*.5,y1-.035),vec2(wd*.97,y1+.03)),max(bx(vec2(x+.18*(y-y1),y),vec2(wd*.80,.40),vec2(wd*.825,y1)),bx(vec2(x+.18*(y-y1),y),vec2(wd*.7,.44),vec2(wd*.722,y1))));
 else if(sgn==1.)lt=max(bx(q,vec2(wd*.5,y1-.045),vec2(wd*.95,y1+.03)),bx(vec2(x-.2*(y-.45),y),vec2(wd*.8,.36),vec2(wd*.83,.53)));
 else if(sgn==2.)lt=max(bx(q,vec2(wd*.56,y1-.045),vec2(wd*.95,y1+.03)),-1.);
 else if(sgn==3.)lt=bx(q,vec2(wd*.55,y1-.035),vec2(wd*.97,y1+.022));
 else if(sgn==4.)lt=bx(q,vec2(wd*.52,y1-.075),vec2(wd*.9,y1+.035));
 else if(sgn==5.)lt=.088-length((q-vec2(wd*.7,y1-.04))*vec2(1.,1.15));
 else if(sgn==6.)lt=max(bx(q,vec2(wd*.6,y1+.0),vec2(wd*.95,y1+.035)),bx(q,vec2(wd*.8,y1-.1),vec2(wd*.95,y1-.025)));
 else if(sgn==7.)lt=bx(q,vec2(wd*.5,y1-.04),vec2(wd*.96,y1+.03));
 else lt=.1-length((q-vec2(wd*.74,y1+.02))*vec2(1.,.92));
 lamp=SS(lt)*avc;ln=max(ln,.8*(1.-smoothstep(.003,.003+px*1.5,abs(lt))));
 feu=lamp*SS(lt-.007)*SS(.019-lt);if(sgn==5.||sgn==8.)feu=lamp*SS(lt-.012)*SS(.026-lt);
 vec2 po=vec2((fract(x*10.5)-.5)/10.5,q.y-(y1-.004));opt=lamp*(1.-feu)*smoothstep(.026,.018,length(po));if(sgn==5.||sgn==8.)opt=lamp*smoothstep(.05,.04,length((q-vec2(wd*(sgn==5.?.7:.74),y1+(sgn==5.?-.04:.02)))));
 // calandre et entrée d'air
 float el=U4.z,gy1=y1-.085,gw=wd*(sgn==0.?.6:.56);float gb=sgn==3.||sgn==5.||sgn==8.?-1.:el>.5?bx(vec2(x,y),vec2(-gw,gy1-.06),vec2(gw,gy1)):bx(vec2(x+.35*max(0.,gy1-.08-y),y),vec2(-gw,.47),vec2(gw,gy1));
 float gi=bx(vec2(x-.5*(y-.33),y),vec2(-wd*.66,.285),vec2(wd*.66,sgn==3.||sgn==8.?.41:.4)),lat=bx(vec2(x,y),vec2(wd*.77,.33),vec2(wd*.93,.47));if(sgn==3.||sgn==4.||sgn==7.||sgn==8.)gi=max(gi,lat);
 float gt=max(gb,gi);float gk=SS(gt)*avc*(1.-lamp);blk=max(blk,gk);if(gk>.5&&px<.012){float mt=sgn==0.?step(.62,fract((x+y)*22.))+step(.62,fract((x-y)*22.)):sgn==2.||sgn==6.?step(.55,fract(y*20.))*step(.2,fract(x*14.)):step(.6,fract(y*26.));chr=.16*mt*smoothstep(.012,.004,px);}
 if(gb>-.012&&gb<0.&&sgn!=2.&&el<.5)chr=.75*fin*avc;ht-=.02*smoothstep(-.012,.012,gt);
 if(sgn==7.&&abs(y-(gy1+.02))<.005&&x<wd*.5)pc=vec3(.6,.02,.03);}
// face arrière
if(z<-b+.45&&y>.3){float lt=-1.;float y1=be-.13;vec2 q=vec2(x,y-.05*(x/wd-.72));
 if(sgn==0.)lt=bx(q,vec2(wd*.34,y1-.03),vec2(wd*.97,y1+.045));else if(sgn==1.||sgn==7.)lt=bx(q,vec2(wd*.5,y1-.05),vec2(wd*.98,y1+.05));else if(sgn==2.||sgn==6.)lt=max(bx(q,vec2(wd*.62,y1+.01),vec2(wd*.97,y1+.06)),bx(q,vec2(wd*.82,y1-.1),vec2(wd*.97,y1+.04)));else if(sgn==3.||sgn==8.)lt=bx(q,vec2(-wd,y1-.01),vec2(wd*.97,y1+.035));else if(sgn==5.)lt=.09-length(q-vec2(wd*.76,y1-.02));else lt=bx(q,vec2(wd*.77,y1-.16),vec2(wd*.96,y1+.05));
 if(U4.y>.5)lt=bx(vec2(x,y),vec2(wd*.85,y1-.2),vec2(wd*.98,y1+.14));rouge=SS(lt)*arc;feu=rouge*SS(lt-.008)*SS(.022-lt);ln=max(ln,.8*(1.-smoothstep(.003,.003+px*1.5,abs(lt))));blk=max(blk,SS(.43-y)*arc);
 if(sgn==0.&&x<wd*.36)blk=max(blk,SS(min(y-(y1-.03),y1+.045-y))*arc*(1.-rouge));float ec=bx(vec2(x,y),vec2(wd*.52,.33),vec2(wd*.7,.375));if(U4.z<.5&&ec>0.)chr=.8;ht-=.01*smoothstep(-.01,.01,bx(vec2(x,y),vec2(-.34,.5),vec2(.34,.66)));}
// livrée de police
if(U4.w>.5&&sd>.5&&y>.5&&y<be-.02){float s=y-.5;if(s<.1)pc=vec3(.02,.09,.42);else if(s>.125&&s<.16)pc=vec3(.75,.02,.03);}
// dégâts : rayures, tôle nue, verre étoilé
float dm=clamp(vD,0.,1.);float nz=vn(vP.zy*vec2(26.,60.)+vP.x*9.)*.6+vn(vP.zy*90.+vP.x*31.)*.4;float scr=smoothstep(1.08,1.3,nz+dm*.55)*step(.04,dm);
#ifdef VITRE
if(gl<.5)discard;
#else
if(uTr>.5&&gl>.5&&abs(y)>0.)discard;
#endif
bool ded=!gl_FrontFacing&&uTr>.5;
// poussière de la route : bas de caisse, derrière les roues, traînées de pluie
float sal=uSa*(smoothstep(.75,.22,y)*(.30+.7*vn(vP.zy*vec2(3.,9.)+vP.x))+.8*smoothstep(.45,.0,da-U3.w)*smoothstep(.9,.3,y)*vn(vP.zy*7.)+.10*vn(vP.zx*2.3));sal*=.55*(1.-lamp)*(1.-rouge);
diffuseColor.rgb=pc;float ro=roughness,me=metalness;
#ifndef VITRE
{float pf=step(.982,hh(floor(vP.zy*420.+vP.x*137.)))*smoothstep(.006,.0015,px);diffuseColor.rgb+=pc*pf*.10;}
#endif
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.02),blk);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.64,.66),chr);diffuseColor.rgb*=1.-.8*ln*fin*(1.-blk);
if(scr>0.&&gl<.5&&lamp<.5)diffuseColor.rgb=mix(diffuseColor.rgb,mix(pc*.35+vec3(.09),vec3(.05,.04,.035),step(.6,vn(vP.zy*140.))),scr*.75);
float dead=smoothstep(.34,.4,dm);
float fis=0.;vec3 gc=vec3(.014,.018,.02);if(dm>.12&&gl>.5){float c1=1.-smoothstep(.0,.055,cr(vP.zy*vec2(24.)+vP.x*17.));fis=c1*smoothstep(.12,.4,dm)*.85;gc=mix(gc,vec3(.72,.78,.8),fis);if(dm>.62&&hh(floor((vP.zy+vP.x)*22.))<dm*.8){
#ifdef VITRE
discard;
#endif
gc=vec3(.004);}}diffuseColor.rgb=mix(diffuseColor.rgb,gc,gl);
vec3 lc=vec3(.035,.038,.042);lc=mix(lc,vec3(.5,.55,.6),opt*.8);lc=mix(lc,vec3(.95),feu);diffuseColor.rgb=mix(diffuseColor.rgb,mix(lc,vec3(.05),dead),lamp);
diffuseColor.rgb=mix(diffuseColor.rgb,mix(mix(vec3(.2,.004,.008),vec3(.6,.02,.02),feu),vec3(.05,.01,.01),dead),rouge);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.20,.165),sal*(1.-gl));if(ded)diffuseColor.rgb=y>be+.02?vec3(.20,.19,.18):vec3(.035,.036,.04)*(.8+.4*vn(vP.zy*60.));
#ifdef VITRE
diffuseColor.a=clamp(.30+fis+.12*sal,0.,1.);
#endif`)
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.55,blk);roughnessFactor=mix(roughnessFactor,.05,max(gl,max(lamp,rouge)));if(chr>.5)roughnessFactor=.2;if(scr>.3)roughnessFactor=.7;roughnessFactor=mix(roughnessFactor,.85,sal*(1.-gl));if(ded)roughnessFactor=.92;')
 .replace('#include <metalnessmap_fragment>','float metalnessFactor=metalness*(1.-min(1.,gl+blk+lamp+rouge));if(chr>.5)metalnessFactor=.95;metalnessFactor*=1.-sal*.8;if(ded)metalnessFactor=0.;')
 .replace('#include <emissivemap_fragment>','if(dead<.5&&!ded)totalEmissiveRadiance+=vec3(1.,.97,.92)*lamp*(feu*(.75+uL.x)+opt*max(0.,uL.x-.4)*1.2+max(0.,uL.x-.4)*.12)+vec3(1.,.02,.02)*rouge*(feu*(.25+uL.y*1.6)+.15*uL.y);')
 .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float hb=(ht-.004*ln)*clamp(.03/px,0.,1.);vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 R1=cross(sy,normal),R2=cross(normal,sx);float dt=dot(sx,R1);vec3 gd=sign(dt)*(dFdx(hb)*R1+dFdy(hb)*R2);vec3 nn=normalize(abs(dt)*normal-gd);normal=normalize(mix(normal,nn,.8));}`).replace('#include <clearcoat_normal_fragment_begin>','vec3 clearcoatNormal=normal;').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n#ifndef VITRE\nif(blk>.5||scr>.35||ded)material.clearcoat=0.;material.clearcoat*=1.-sal*.9;\n#endif').replace('#include <opaque_fragment>','#ifdef VITRE\n{float rf=dot(reflectedLight.directSpecular+reflectedLight.indirectSpecular,vec3(.3,.5,.2));diffuseColor.a=clamp(max(diffuseColor.a,rf*1.1),0.,1.);outgoingLight=totalDiffuse*1.+totalSpecular/max(diffuseColor.a,.05)*min(1.,diffuseColor.a*1.4);}\n#endif\n#include <opaque_fragment>')};
 m.customProgramCacheKey=()=>'auto7'+verre;return m}
// roue : pneu sculpté, jante à branches creusées, disque, étrier, écrous
const wheelG={};function wheel(r,wd,n,fin=1){const k=r+'_'+n+'_'+fin;if(wheelG[k])return wheelG[k];const p=[],c=[],mt=[],nr=[];const add=(g,hex,me,lisse=1)=>{if(!lisse){g=g.toNonIndexed();g.computeVertexNormals()}else{if(g.index)g=g.toNonIndexed()}const q=new T.Color(hex),m=g.attributes.position.count;for(let i=0;i<m*3;i++){p.push(g.attributes.position.array[i]);nr.push(g.attributes.normal.array[i])}for(let i=0;i<m;i++){c.push(q.r,q.g,q.b);mt.push(me)}};const R=a=>a.rotateZ(-Math.PI/2),S=PETIT||!fin?22:56,j=r*.70,x1=wd/2;
 // pneu : flancs bombés, épaules et rainures
 const L=[[j,-x1*.86],[j+r*.05,-x1*.97],[r*.86,-x1*1.04],[r*.955,-x1*.97],[r*.988,-x1*.84],[r,-x1*.70]];if(fin)for(const g of[-.42,0,.42])L.push([r,x1*(g-.07)],[r-.009,x1*(g-.06)],[r-.009,x1*(g+.06)],[r,x1*(g+.07)]);const M=L.slice(0,6).map(([a,b])=>[a,-b]).reverse();L.push(...M);const pn=new T.LatheGeometry(L.map(a=>new T.Vector2(...a)),S);add(R(pn),'#1a1b1d',0);
 if(fin&&!PETIT)for(let i=0;i<S*1.5;i++){const a=i/(S*1.5)*6.2832;for(const s of[-1,1]){const b=new T.BoxGeometry(wd*.17,.007,.010).translate(s*wd*.40,r-.0015,0).rotateX(a);add(b,'#0c0d0e',0,0)}}
 // fût et rebord de jante
 add(R(new T.CylinderGeometry(j*.985,j*.95,wd*.86,S,1,true).scale(1,1,1)),'#3c4046',.8);{const l=[[j*.90,x1*.50],[j*.955,x1*.74],[j*.985,x1*.90],[j*1.012,x1*.95],[j*1.03,x1*.88]].map(a=>new T.Vector2(...a));add(R(new T.LatheGeometry(l,S)),'#c4c8cc',1)}
 add(R(new T.CircleGeometry(j*.96,S).rotateX(-Math.PI/2).translate(0,-x1*.35,0)),'#101113',.1);
 // disque ventilé et étrier
 add(R(new T.CylinderGeometry(j*.70,j*.70,.022,S).translate(0,x1*.05,0)),'#8b8f93',1);add(R(new T.CylinderGeometry(j*.36,j*.36,.05,24).translate(0,x1*.10,0)),'#3a3d41',.7);
 // branches : profil bombé, doublées, creusées vers le moyeu
 const br=(an,lg,ep,tw,hex,me)=>{const g=new T.BoxGeometry(ep,j*.88,lg,2,6,2),P=g.attributes.position;for(let i=0;i<P.count;i++){let X=P.getX(i),Y=P.getY(i)+j*.51,Z=P.getZ(i);const t=Y/j,cr=1-.55*sm(.15,.95,1-t)*0;Z*=(.72+.55*Math.pow(1-t,2)+.25*sm(.8,1,t))*cr;X+=x1*(.60+.20*t*t)-ep*.5-.012*Math.abs(Z)/lg;P.setXYZ(i,X,Y,Z+tw*t*j)}g.computeVertexNormals();g.rotateX(an);add(g,hex,me)};
 if(n==10)for(let i=0;i<10;i++)br(i/10*6.2832,.034,.036,(i%2?.045:-.045),'#a9aeb4',1);else if(n==7)for(let i=0;i<7;i++){br(i/7*6.2832,.062,.034,0,'#b8bdc2',1)}else for(let i=0;i<5;i++){br(i/5*6.2832-.15,.044,.036,-.06,'#c2c6ca',1);br(i/5*6.2832+.15,.044,.036,.06,'#c2c6ca',1)}
 add(R(new T.CylinderGeometry(r*.115,r*.15,.05,28).translate(0,x1*.60,0)),'#b4b9be',1);add(R(new T.CylinderGeometry(r*.085,r*.092,.014,28).translate(0,x1*.60+.031,0)),'#1c1e21',.3);if(fin)for(let i=0;i<5;i++){const a=i/5*6.2832;add(R(new T.CylinderGeometry(.0095,.0095,.02,6).translate(Math.sin(a)*r*.17,x1*.60+.018,Math.cos(a)*r*.17)),'#6c7075',1,0)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(nr,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('aM',new T.Float32BufferAttribute(mt,1));return wheelG[k]=g}
const whM=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:1,envMapIntensity:1.2,side:T.DoubleSide});whM.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aM;varying float vM;varying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvM=aM;vW=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vM;varying vec3 vW;\nfloat h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}').replace('#include <color_fragment>','#include <color_fragment>\nfloat rr=length(vW.yz);float pou=(vM<.5?.42:.22)*(.6+.4*h2(floor(vec2(atan(vW.y,vW.z)*30.,rr*90.))));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.175,.145),pou*.6);').replace('#include <roughnessmap_fragment>','float roughnessFactor=vM<.5?.90:mix(.52,.24,vM)+pou*.4;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vM*.92*(1.-pou*.7);')};
const dkM=new T.MeshStandardMaterial({color:0x0d0e10,roughness:.8,side:T.DoubleSide});
// habitacle : sièges, planche de bord, volant, écran, banquette ; passages de roue
const inM=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,color:0xffffff});inM.color.setScalar(2.3);const habG={};
function habitacle(k){if(habG[k])return habG[k];const c=CAT[k],u=geo(k).u,w=u.w,p=[],nr=[],col=[],ix=[];const add=(g,hex)=>{const o=p.length/3,q=new T.Color(hex);p.push(...g.attributes.position.array);nr.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)col.push(q.r,q.g,q.b);const I=g.index?g.index.array:Array.from({length:g.attributes.position.count},(_,i)=>i);for(const i of I)ix.push(o+i)};
 const ov=(W2,H2,D2,x,y,z,rx=0,e=.45)=>{const g=new T.SphereGeometry(1,18,12),P=g.attributes.position,f=v=>Math.sign(v)*Math.pow(Math.abs(v),e);for(let i=0;i<P.count;i++)P.setXYZ(i,f(P.getX(i))*W2/2,f(P.getY(i))*H2/2,f(P.getZ(i))*D2/2);g.computeVertexNormals();return g.rotateX(rx).translate(x,y,z)};
 const za=mix(u.rf,u.rr,.30),xs=w*.42,ys=u.be*.50,cu=['#24262a','#2b2926','#1d1f23','#3b3631'][k.length%4],lis='#8a8f94';
 add(new T.BoxGeometry(w*1.74,.05,(u.co-u.re)*.98).translate(0,.27,(u.co+u.re)/2),'#17181a');
 for(const s of[-1,1]){add(ov(.50,.17,.52,s*xs,ys-.02,za+.20),cu);add(ov(.48,.66,.17,s*xs,ys+.33,za-.13,-.26),cu);for(const q of[-1,1])add(ov(.10,.52,.22,s*xs+q*.21,ys+.29,za-.08,-.26),cu);add(ov(.27,.18,.11,s*xs,ys+.74,za-.26,-.18),cu);for(const q of[-.06,.06])add(new T.CylinderGeometry(.007,.007,.16,8).translate(s*xs+q,ys+.63,za-.23),lis)}
 if(c.f!='van'){const zb=Math.max(u.rr+.10,za-.92);add(ov(w*1.45,.18,.50,0,ys-.01,zb+.12),cu);add(ov(w*1.45,.58,.16,0,ys+.30,zb-.16,-.30),cu);for(const s of[-1,1])add(ov(.24,.14,.09,s*xs,ys+.62,zb-.27,-.2),cu)}
 const zd=u.co-.20,yd=u.be-.02;add(ov(w*1.72,.24,.52,0,yd-.02,zd,0,.5),'#1b1d20');add(ov(w*1.66,.20,.30,0,yd-.20,zd-.08,0,.5),'#26282c');add(ov(.42,.17,.30,xs,yd+.05,zd-.16,0,.6),'#141517');add(new T.BoxGeometry(.24,.42,.62).translate(0,ys-.10,za+.28),'#1f2124');add(new T.BoxGeometry(.25,.15,.012).rotateX(-.22).translate(0,yd+.09,zd-.24),'#0b1a24');
 const zv=Math.min(zd-.40,za+.06+.415),PO=poste(k),yv=yd-(PO.bas||0)+(PO.cb=='haut'||PO.cb=='bande'?-.045:PO.cb=='dalle'&&PO.flot?-.035:.022);add(new T.TorusGeometry(PO.vol[0],.016,10,36).rotateX(.42).translate(xs,yv,zv),'#111214');add(ov(.13,.10,.05,xs,yv,zv+.012,.42),'#17181b');for(const q of[-1,1])add(new T.BoxGeometry(.13,.022,.012).rotateX(.42).translate(xs+q*.11,yv,zv+.008),'#2a2c30');{const Lc=Math.max(.24,zd-.12-zv);add(new T.CylinderGeometry(.03,.03,Lc,10).rotateX(1.15+.84).translate(xs,yv-.02-Lc*.2,zv+Lc/2),'#111214')};
 add(ov(.20,.055,.03,0,u.H-.16,u.rf+.02),'#101113');
 const gar=[-1,1].map(s=>{const g=ov(.05,.30,(u.co-u.re)*.62,s*w*.90,u.be-.20,(za+.1),0,.3),q=new T.Color('#202226'),n=g.attributes.position.count,c=new Float32Array(n*3);for(let i=0;i<n;i++)c.set([q.r,q.g,q.b],i*3);g.setAttribute('color',new T.BufferAttribute(c,3));return g});
 // passages de roue
 for(const z of[u.zf,u.zr])for(const s of[-1,1]){const g=new T.CylinderGeometry(u.r+.05,u.r+.05,.30,20,1,true,-Math.PI*.56,Math.PI*1.12).rotateZ(Math.PI/2);g.rotateX(0);const P=g.attributes.position,N=g.attributes.normal;for(let i=0;i<P.count;i++){const X=P.getX(i),Y=P.getY(i),Z=P.getZ(i);P.setXYZ(i,X,Y,Z);N.setXYZ(i,-N.getX(i),-N.getY(i),-N.getZ(i))}add(g.translate(s*(w-.17),u.r,z),'#0c0d0e');add(new T.CircleGeometry(u.r+.09,20).rotateY(s*Math.PI/2).translate(s*(w-.325),u.r+.01,z),'#0a0b0c')}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(nr,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ix);return habG[k]={g,gar,vol:[xs,yv,zv],rv:PO.vol[0],siege:[xs,ys+.03,za+.06]}}
// rétroviseurs, essuie-glaces, antenne
const retG=(()=>{const g=new T.SphereGeometry(1,20,14),P=g.attributes.position,f=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);for(let i=0;i<P.count;i++){let x=f(P.getX(i),.6)*.115,y=f(P.getY(i),.62)*.072,z=f(P.getZ(i),.8)*.075;if(z<0)z*=.42;P.setXYZ(i,x,y,z)}g.computeVertexNormals();return g})(),glG=new T.PlaneGeometry(.185,.108),glM=new T.MeshStandardMaterial({color:0xdfe6ea,metalness:1,roughness:.03}),noM=new T.MeshStandardMaterial({color:0x111214,roughness:.6});
let plN=0;const plT=[];function plate(){if(plT.length>=14)return plT[plN++%14];const L='ABCDEFGHJKLMNPQRSTVWXYZ',r=n=>Math.floor(Math.random()*n),x=()=>L[r(23)];const t=canvas(256,56,g=>{g.fillStyle='#f4f4f0';g.fillRect(0,0,256,56);g.fillStyle='#12399a';g.fillRect(0,0,24,56);g.fillRect(232,0,24,56);g.fillStyle='#fff';g.font='700 15px Arial';g.textAlign='center';g.fillText('F',12,48);g.fillText('95',244,48);g.fillStyle='#111';g.font='700 40px Overpass,Arial';g.textBaseline='middle';g.fillText(`${x()}${x()}-${100+r(899)}-${x()}${x()}`,128,31)});const m=new T.MeshLambertMaterial({map:t});plT.push(m);return m}
const nmT={};const badge=k=>nmT[k]=nmT[k]||(()=>{const n=CAT[k].n.replace(/^(Peugeot|Renault|Dacia|Citroën|Volkswagen|Alpine|Porsche|BMW|Tesla) /,'').replace(/ (Hybrid|E-Tech|Propulsion|GTS|Carrera|de police).*| \d{3}$/,'').toUpperCase();const t=canvas(256,48,g=>{g.clearRect(0,0,256,48);g.fillStyle='#d6dade';g.font='600 34px Overpass,Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(n,128,26,250)});return new T.MeshStandardMaterial({map:t,transparent:true,metalness:.7,roughness:.3,depthWrite:false})})();
const wM=new T.Matrix4(),wQ=new T.Quaternion(),wE=new T.Euler(0,0,0,'YXZ'),wP=new T.Vector3(),wS=new T.Vector3();
export function corps(k,color){const G=geo(k),c=CAT[k],o=new T.Group();const m=bodyMat(k,color),v2=bodyMat(k,color,1);v2.uSa=m.uSa;v2.uTr.value=1;const b=new T.Mesh(G.g.lo,m);b.castShadow=b.receiveShadow=true;o.add(b);const gv=new T.Mesh(G.g,v2);gv.renderOrder=3;
 const n=c.f=='gt'||c.f=='cou'?10:c.ch>200?10:c.sg==2||c.sg==6?7:5;const w=new T.InstancedMesh(wheel(G.r,.215,n,0),whM,4);w.castShadow=true;w.frustumCulled=false;o.add(w);
 const det=new T.Group();o.add(det);const H=habitacle(k),hb=new T.Mesh(H.g,inM);hb.receiveShadow=true;const ga=new T.Group(),gr=H.gar.map(g=>new T.Mesh(g,inM));ga.add(hb,...gr);det.add(ga,gv);const fl=new T.Mesh(boG,dkM);fl.scale.set(c.l*.74,.09,c.L*.72);fl.position.y=.215;det.add(fl);
 const pg=plG;const pf=new T.Mesh(pg,plate()),pr=new T.Mesh(pg,pf.material);pf.position.set(0,.42,c.L/2+.016);pr.position.set(0,.5,-c.L/2-.014);pr.rotation.y=Math.PI;det.add(pf,pr);const bd=new T.Mesh(bdG,badge(k));bd.position.set(0,.66,-c.L/2-.012);bd.rotation.y=Math.PI;det.add(bd);
 const pe=new T.MeshPhysicalMaterial({color,roughness:.36,metalness:.35,clearcoat:1,clearcoatRoughness:.04});const mi=[-1,1].map(s=>{const g=new T.Group(),q=new T.Mesh(retG,pe),gl=new T.Mesh(glG,glM),br=new T.Mesh(boG,noM);q.castShadow=true;gl.position.set(0,0,-.033);gl.rotation.y=Math.PI;br.scale.set(.11,.022,.05);br.position.set(-s*.10,-.055,.005);br.rotation.z=s*.35;g.add(q,gl,br);g.position.set(s*(c.l/2+.075),G.u.be+.075,G.u.co-.22);det.add(g);return g});
 // essuie-glaces posés au bas du pare-brise, antenne de toit
 const pen=Math.atan2(G.u.H-G.u.ho-.12,G.u.co-G.u.rf);for(const x of[.12,-.42]){const e=new T.Mesh(boG,noM);e.scale.set(.52,.012,.016);e.position.set(x+.10,G.u.ho+.112,G.u.co-.045);e.rotation.set(-pen*.3,0,.05);det.add(e)}
 if(c.f!='gt'){const a=new T.Mesh(anG,pe);a.position.set(0,G.u.H+.004,G.u.rr+.12);det.add(a)}
 return{gr,ga,col:color,o,det,b,gv,w,wn:n,m,v2,pe,mi,pl:[pf,pr,bd],G,H,sp:0,own:0,wd:[0,0,0,0],flat:[0,0,0,0],pre:-1}}
const boG=new T.BoxGeometry(1,1,1),plG=new T.PlaneGeometry(.52,.114),bdG=new T.PlaneGeometry(.42,.079),anG=(()=>{const g=new T.ConeGeometry(.055,.075,14);const P=g.attributes.position;for(let i=0;i<P.count;i++){const y=P.getY(i);P.setX(i,P.getX(i)*.42);P.setZ(i,P.getZ(i)*1.5-(y+.0375)*.9)}g.computeVertexNormals();return g.translate(0,.035,0)})();
// de près : tôle fine, habitacle et vitres transparentes ; de loin : version légère
export function niveau(v,pres){if(v.deux||v.pre===pres)return;v.pre=pres;v.det.visible=!!pres;v.m.uTr.value=pres?1:0;if(!v.own)v.b.geometry=pres?v.G.g:v.G.g.lo;v.w.geometry=wheel(v.G.r,.215,v.wn,pres?1:0)}
// ouvre une portière avant : s = 1 conducteur (à gauche), -1 passager ; a de 0 (fermée) à 1 (grande ouverte)
export function porte(v,s,a){if(v.deux)return;v.pt=v.pt||{};let p=v.pt[s];const c=s>0?'x':'y',ou=a>.002;v.m.uPo.value[c]=v.v2.uPo.value[c]=ou?1:0;const G=v.G,re=v.mi[s>0?1:0];
 if(!p){if(!ou)return;const u=G.u,g=new T.Group(),hx=s*u.w*.94,hz=u.co-.13;g.position.set(hx,0,hz);const M=[bodyMat(v.k,v.col),bodyMat(v.k,v.col,1)].map((m,i)=>{m.uPo.value.set(0,0,s);m.uSa=v.m.uSa;m.uTr.value=1;const q=new T.Mesh(v.b.geometry,m);q.position.set(-hx,0,-hz);q.castShadow=!i;if(i)q.renderOrder=3;g.add(q);return q});
  // contre-porte : panneau, accoudoir, poignée, haut-parleur
  const zb=mix(u.rf,u.rr,.46),Lp=hz-zb-.05,zc=(hz+zb)/2,li=new T.Group(),bo=(w,h,d,x,y,z,m)=>{const q=new T.Mesh(boG,m);q.scale.set(w,h,d);q.position.set(x-hx,y,z-hz);li.add(q)};const X=s*(u.w-.075);bo(.045,u.be-.40,Lp,X,(u.be+.36)/2,zc,ptM[0]);bo(.075,.05,Lp*.62,X-s*.045,u.be-.27,zc-.05,ptM[1]);bo(.018,.024,.11,X-s*.035,u.be-.12,zc+.16,ptM[2]);bo(.02,.15,.15,X-s*.022,u.be-.46,zc+.25,ptM[1]);g.add(li);v.det.add(g);p=v.pt[s]={g,M,re:re.position.clone(),hx,hz}}
 p.g.visible=ou;v.gr[s>0?1:0].visible=!ou;for(const q of p.M)q.geometry=v.b.geometry;const an=-s*a*1.12;p.g.rotation.y=an;const dx=p.re.x-p.hx,dz=p.re.z-p.hz,co=Math.cos(an),si=Math.sin(an);re.position.set(p.hx+dx*co+dz*si,p.re.y,p.hz-dx*si+dz*co);re.rotation.y=an}
const ptM=[new T.MeshStandardMaterial({color:0x26282c,roughness:.8}),new T.MeshStandardMaterial({color:0x17181b,roughness:.7}),new T.MeshStandardMaterial({color:0xb9bdc1,roughness:.3,metalness:.9})];
export const jette=v=>{for(const s in v.pt||{})for(const q of v.pt[s].M)q.material.dispose();v.m.dispose();v.w.dispose();v.v2?.dispose();v.pe?.dispose()};
export function roues(v,st){const G=v.G,x=CAT[v.k].l/2-.155;for(let i=0;i<4;i++){const f=i<2,s=i%2?1:-1;wE.set(v.sp,(s<0?Math.PI:0)+(f?-st*.5:0),0);wQ.setFromEuler(wE);if(s<0)wQ.setFromEuler(wE.set(-v.sp,Math.PI+(f?-st*.5:0),0));const cam=v.wd[i];if(cam){wM.makeRotationZ(s*cam*.45);wQ.premultiply(new T.Quaternion().setFromRotationMatrix(wM))}wM.compose(wP.set(s*(x-cam*.08),G.r-v.flat[i]*.055+(v.su?v.su[i]:0),(f?G.zf:G.zr)-(cam*.09)),wQ,wS.set(1,1-v.flat[i]*.09,1));v.w.setMatrixAt(i,wM)}v.w.instanceMatrix.needsUpdate=true}
// ---- choc : (px,pz) point local, (dx,dz) direction de poussée locale, v m/s
export function choc(v,px,py,pz,dx,dz,sp){const c=CAT[v.k];if(!v.own){v.b.geometry=v.G.g.clone();v.gv.geometry=v.b.geometry;v.own=1}const g=v.b.geometry,p=g.attributes.position,D=g.attributes.aD,a0=v.G.g.attributes.position;
 // les petites légères se plient plus que les grosses rigides ; énergie ~ v²
 const sou=1.25-.42*Math.min(1,(c.kg-1000)/1000)-(c.f=='suvc'||c.f=='suv'?.1:0)+(c.sg==2?.1:0);const e=Math.min(1,(sp/17)**1.55)*sou;const R=.42+1.05*e,dep=.62*e;let mx=0;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),ax=X-px,ay=(Y-py)*.75,az=Z-pz,d=Math.sqrt(ax*ax+ay*ay+az*az);if(d>R)continue;const k=(1-(d/R)**2)**1.6;const h1=rnd(Math.round(a0.getX(i)*9)*7.1+Math.round(a0.getZ(i)*9)*3.3+Math.round(a0.getY(i)*9)),pli=1+.55*Math.sin(d*17+h1*4)*Math.min(1,e*2);let m=dep*k*pli;const lim=.7*sou-Math.hypot(X-a0.getX(i),Z-a0.getZ(i));m=Math.min(m,Math.max(0,lim));const bk=(h1-.5)*dep*k*.35;p.setXYZ(i,X+dx*m+bk*.4,Y+(Y>.55?1:-.4)*dep*k*.22*Math.abs(dz)*(h1+.2)-Math.abs(dx)*dep*k*.05,Z+dz*m+bk*.3);D.setX(i,Math.min(1,D.getX(i)+k*(.18+e*1.15)));mx=Math.max(mx,m)}
 p.needsUpdate=D.needsUpdate=true;g.computeVertexNormals();
 // éléments qui cassent
 const out=[];if(Math.abs(dz)>.5){const q=dz<0?0:1;const s=v.pl[q];if(e>.16&&s.visible){s.position.z+=dz*dep*.8;s.rotation.z+=(rnd(px*31)-.5)*e*1.4;if(e>.45){s.visible=false;out.push(['plaque',s])}}if(q==1)v.pl[2].visible=e<.35&&v.pl[2].visible}
 v.mi.forEach((q,i)=>{const s=i?1:-1;if(q.visible&&Math.abs(px-s*c.l/2)<.5&&Math.abs(pz-q.position.z)<.9&&e>.12){q.visible=false;out.push(['retro',q])}});
 for(let i=0;i<4;i++){const wx=(i%2?1:-1)*(c.l/2-.13),wz=i<2?v.G.zf:v.G.zr;if(Math.hypot(px-wx,pz-wz)<.85&&e>.3){v.wd[i]=Math.min(1,v.wd[i]+e*.8);if(e>.42)v.flat[i]=1}}
 return{e,av:pz>c.L*.2,out,verre:e>.2&&(py>.7||e>.4)}}
export function neuf(v){v.b.geometry=v.pre?v.G.g:v.G.g.lo;v.gv.geometry=v.G.g;v.own=0;v.wd=[0,0,0,0];v.flat=[0,0,0,0];for(const q of[...v.mi,...v.pl])q.visible=true;v.pl[0].position.set(0,.42,CAT[v.k].L/2+.016);v.pl[1].position.set(0,.5,-CAT[v.k].L/2-.014);v.pl[0].rotation.z=v.pl[1].rotation.z=0}
// accélération calée pour retrouver le 0 à 100 et la vitesse maxi constructeur
const AC={};export function accel(k,v){const c=CAT[k];let a=AC[k];if(!a){const P=c.ch*735.5*.86,m=c.kg+90,vm=c.v/3.6;const t100=(q)=>{let v=0,t=0;while(v<27.78&&t<30){const f=Math.min(9.4*q[0],P*q[0]/(m*Math.max(v,1)));v+=(f*(1-Math.min(1,v/vm)**40)-.12-q[1]*v*v)*.02;t+=.02}return t};const cd=.00011;let lo=.3,hi=3;if(!c.s)lo=hi=1;else for(let i=0;i<24;i++){const q=(lo+hi)/2;t100([q,cd])>c.s?lo=q:hi=q}a=AC[k]={P,m,vm,q:(lo+hi)/2,cd}}return Math.min(9.4*a.q,a.P*a.q/(a.m*Math.max(v,1)))*Math.max(0,1-Math.min(1,v/a.vm)**40)-.12-a.cd*v*v}
