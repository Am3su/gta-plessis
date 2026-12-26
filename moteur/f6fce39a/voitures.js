// Voitures : catalogue (puissance, 0 à 100, vitesse maxi, masse, dimensions constructeur), carrosserie galbée et tôle déformable.
// Formes génériques : aucune marque, calandre ou logo n'est copié.
import * as T from 'three';
import {W,hAt,canvas,rnd} from './monde.js';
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
const GE={};function geo(k){if(GE[k])return GE[k];const c=CAT[k],f=F[c.f],L=c.L,b=L/2,w=c.l/2,H=c.H,co=f.co*L,rf=f.rf*L,rr=f.rr*L,re=f.re*L,ho=f.ho*H,be=f.be*H,wb=f.wb*L,r=f.r;const zf=wb/2+L*.012,zr=-wb/2+L*.012;
 const top=[[-b,.62*ho],[-b+.035,be*.86],[re-.02,be*1.0],[re+.03,be+.02],[mix(re,rr,.5),mix(be,H,.62)],[rr-.03,H-.035],[rr+.1,H-.008],[mix(rr,rf,.45),H],[rf-.08,H-.01],[rf+.05,H-.05],[mix(rf,co,.5),mix(H,ho+.1,.53)],[co-.03,ho+.1],[co+.06,ho+.055],[b-.34,ho-.02],[b-.12,ho-.1],[b-.035,ho-.2],[b,.44]];
 // lissage de la ligne
 const T0=z=>{let s=0,n=0;for(let d=-2;d<=2;d++){const g=3-Math.abs(d);s+=pl(top,Math.max(-b,Math.min(b,z+d*.03)))*g;n+=g}return s/n};
 const Z=[];const nz=54;for(let i=0;i<=nz;i++){const u=i/nz*2-1;Z.push(b*Math.sign(u)*(1-Math.pow(1-Math.abs(u),1.45)))}
 const plan=z=>{const e=Math.max(0,(Math.abs(z)-(b-.62))/.62);return 1-.13*Math.pow(e,2.6)};
 const P=[],A=[],I=[];const NS=17;// demi-section
 for(const z of Z){const t=T0(z),hw=w*plan(z),y0=.2+.1*sm(b-.35,b,Math.abs(z));const cab=Math.max(0,t-be*1.0);const sec=[];const sh=Math.min(be-.02,t-.05);
  sec.push([hw*.9,y0]);sec.push([hw*.975,y0+.05]);sec.push([hw*.995,mix(y0,sh,.35)]);sec.push([hw,mix(y0,sh,.55)]);sec.push([hw*.992,mix(y0,sh,.78)]);sec.push([hw*.978,mix(y0,sh,.93)]);sec.push([hw*.955,sh]);
  if(cab>.03){const ti=f.van?.07:.2;for(const q of[.12,.35,.6,.82,.94])sec.push([hw*(.935-ti*Math.min(1,cab/.55)*Math.pow(q,1.15)),mix(sh+.02,t-.05,q)]);const rx=hw*(.935-ti*Math.min(1,cab/.55));sec.push([rx*.94,t-.028],[rx*.82,t-.01],[rx*.55,t+.004],[rx*.27,t+.01],[0,t+.012])}
  else{for(const[q,h]of[[.93,.012],[.88,.026],[.8,.036],[.7,.042],[.6,.047],[.48,.051],[.36,.054],[.24,.056],[.12,.0575],[0,.058]])sec.push([hw*q,sh+(t-sh)*Math.min(1,h/.05)])}
  for(let s=-1;s<=1;s+=2)for(let i=0;i<NS;i++){const[x,y]=sec[s<0?i:NS-1-i];P.push(-s*x*-1,y,z);A.push(t)}}
 const M=NS*2;for(let i=0;i<Z.length-1;i++)for(let j=0;j<M-1;j++){const a=i*M+j,q=a+M;I.push(a,q,a+1,a+1,q,q+1)}
 // fermeture des extrémités
 for(const[i,s]of[[0,1],[Z.length-1,-1]]){const o=P.length/3;P.push(0,.42,Z[i]);A.push(.5);for(let j=0;j<M-1;j++){const a=i*M+j;s>0?I.push(o,a,a+1):I.push(o,a+1,a)}}
 const Q=P.slice();for(let i=0;i<Q.length;i+=3){const z=P[i+2],x=Math.min(1,Math.abs(P[i])/w),v=z>0;const e=sm(b-(v?.95:.7),b,Math.abs(z));Q[i+2]=z-Math.sign(z)*(v?.3:.17)*Math.pow(x,2.6)*e;Q[i]=P[i]*(1-.035*e*x*sm(.75,.3,P[i+1]))}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(Q,3));g.setAttribute('aP',new T.Float32BufferAttribute(P.slice(),3));g.setAttribute('aT',new T.Float32BufferAttribute(A,1));g.setAttribute('aD',new T.BufferAttribute(new Float32Array(A.length),1));g.setIndex(I);g.computeVertexNormals();
 // vérifie le sens des faces
 {const n=g.attributes.normal;let s=0;for(let i=0;i<n.count;i++)s+=n.getX(i)*P[i*3];if(s<0){for(let i=0;i<I.length;i+=3){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}g.setIndex(I);g.computeVertexNormals()}}
 g.setAttribute('aN',g.attributes.normal.clone());
 return GE[k]={g,u:{b,w,H,co,rf,rr,re,ho,be,zf,zr,r,van:f.van?1:0},zf,zr,r}}
// peinture, vitrages, phares et joints dessinés au pixel, selon la position d'origine de la tôle
const frag=`
varying vec3 vP;varying vec3 vN0;varying float vT;varying float vD;uniform vec4 U1,U2,U3;uniform vec4 U4;uniform vec3 uL;
float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
float bx(vec2 p,vec2 a,vec2 b){vec2 h=(b-a)*.5,q=abs(p-(a+b)*.5);float r=min(.03,min(h.x,h.y)*.9);q-=h-r;return r-length(max(q,0.))-min(max(q.x,q.y),0.);}
float cr(vec2 p){vec2 i=floor(p);float m=9.,n=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 g=vec2(x,y);vec2 q=g+vec2(hh(i+g),hh(i+g+7.7))-fract(p);float d=dot(q,q);if(d<m){n=m;m=d;}else if(d<n)n=d;}return n-m;}`;
export function bodyMat(k,color){const u=geo(k).u,c=CAT[k];const m=new T.MeshPhysicalMaterial({color,roughness:.34,metalness:.3,clearcoat:1,clearcoatRoughness:.06,side:T.DoubleSide});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{U1:{value:new T.Vector4(u.b,u.w,u.H,u.co)},U2:{value:new T.Vector4(u.rf,u.rr,u.re,u.ho)},U3:{value:new T.Vector4(u.be,u.zf,u.zr,u.r)},U4:{value:new T.Vector4(c.sg,u.van,c.e=='électrique'?1:0,k=='police'?1:0)},uL:LUM});
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aP;attribute vec3 aN;attribute float aT;attribute float aD;varying vec3 vP;varying vec3 vN0;varying float vT;varying float vD;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=aP;vN0=aN;vT=aT;vD=aD;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+frag).replace('#include <color_fragment>',`#include <color_fragment>
float b=U1.x,wd=U1.y,H=U1.z,co=U1.w,rf=U2.x,rr=U2.y,re=U2.z,ho=U2.w,be=U3.x,sgn=U4.x;float x=abs(vP.x),y=vP.y,z=vP.z;vec3 n0=normalize(vN0);float sd=smoothstep(.52,.6,abs(n0.x));
float da=min(length(vec2(z-U3.y,y-U3.w)),length(vec2(z-U3.z,y-U3.w)));if(da<U3.w+.045&&x>wd*.55)discard;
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
diffuseColor.rgb=pc;float ro=roughness,me=metalness;
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.02),blk);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.64,.66),chr);diffuseColor.rgb*=1.-.8*ln*fin*(1.-blk);
if(scr>0.&&gl<.5&&lamp<.5)diffuseColor.rgb=mix(diffuseColor.rgb,mix(pc*.35+vec3(.09),vec3(.05,.04,.035),step(.6,vn(vP.zy*140.))),scr*.75);
float dead=smoothstep(.34,.4,dm);
vec3 gc=vec3(.014,.018,.02);if(dm>.12&&gl>.5){float c1=1.-smoothstep(.0,.055,cr(vP.zy*vec2(24.)+vP.x*17.));gc=mix(gc,vec3(.72,.78,.8),c1*smoothstep(.12,.4,dm)*.85);if(dm>.62&&hh(floor((vP.zy+vP.x)*22.))<dm*.8)gc=vec3(.004);}diffuseColor.rgb=mix(diffuseColor.rgb,gc,gl);
vec3 lc=vec3(.035,.038,.042);lc=mix(lc,vec3(.5,.55,.6),opt*.8);lc=mix(lc,vec3(.95),feu);diffuseColor.rgb=mix(diffuseColor.rgb,mix(lc,vec3(.05),dead),lamp);
diffuseColor.rgb=mix(diffuseColor.rgb,mix(mix(vec3(.2,.004,.008),vec3(.6,.02,.02),feu),vec3(.05,.01,.01),dead),rouge);`)
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.55,blk);roughnessFactor=mix(roughnessFactor,.05,max(gl,max(lamp,rouge)));if(chr>.5)roughnessFactor=.2;if(scr>.3)roughnessFactor=.7;')
 .replace('#include <metalnessmap_fragment>','float metalnessFactor=metalness*(1.-min(1.,gl+blk+lamp+rouge));if(chr>.5)metalnessFactor=.95;')
 .replace('#include <emissivemap_fragment>','if(dead<.5)totalEmissiveRadiance+=vec3(1.,.97,.92)*lamp*(feu*(.75+uL.x)+opt*max(0.,uL.x-.4)*1.2+max(0.,uL.x-.4)*.12)+vec3(1.,.02,.02)*rouge*(feu*(.25+uL.y*1.6)+.15*uL.y);')
 .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float hb=(ht-.004*ln)*clamp(.03/px,0.,1.);vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 R1=cross(sy,normal),R2=cross(normal,sx);float dt=dot(sx,R1);vec3 gd=sign(dt)*(dFdx(hb)*R1+dFdy(hb)*R2);vec3 nn=normalize(abs(dt)*normal-gd);normal=normalize(mix(normal,nn,.8));}`).replace('#include <clearcoat_normal_fragment_begin>','vec3 clearcoatNormal=normal;').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nif(blk>.5||scr>.35)material.clearcoat=0.;')};
 m.customProgramCacheKey=()=>'auto5';return m}
// roue à branches
const wheelG={};const tyM=new T.MeshStandardMaterial({color:0x17181a,roughness:.85}),riM=new T.MeshStandardMaterial({color:0xb9bec4,roughness:.25,metalness:.85}),bkM=new T.MeshStandardMaterial({color:0x0b0c0e,roughness:.9});
function wheel(r,wd,n){const k=r+'_'+n;if(wheelG[k])return wheelG[k];const p=[],c=[];const add=(g,hex)=>{g=g.index?g.toNonIndexed():g;const q=new T.Color(hex),m=g.attributes.position.count;for(let i=0;i<m*3;i++)p.push(g.attributes.position.array[i]);for(let i=0;i<m;i++)c.push(q.r,q.g,q.b)};const R=(a)=>a.rotateZ(-Math.PI/2);
 add(R(new T.LatheGeometry([[r*.68,-wd/2],[r*.93,-wd/2],[r,-wd/2+.025],[r,wd/2-.025],[r*.93,wd/2],[r*.68,wd/2]].map(a=>new T.Vector2(...a)),18)),'#141517');add(R(new T.CylinderGeometry(r*.69,r*.69,wd*.8,14)),'#0c0d0f');add(R(new T.TorusGeometry(r*.67,.014,4,18).rotateX(Math.PI/2).translate(0,wd/2-.008,0)),'#8f959b');
 for(let i=0;i<n;i++){const s=new T.BoxGeometry(.03,r*.6,.045+(.02*(i%2)));s.translate(0,r*.36,0);s.rotateX(i/n*Math.PI*2);s.translate(wd/2-.02,0,0);add(s,'#7d8389')}add(R(new T.CylinderGeometry(r*.13,r*.13,.04,8).translate(0,wd/2-.01,0)),'#3a3e43');
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return wheelG[k]=g}
const whM=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.45}),dkM=new T.MeshStandardMaterial({color:0x0d0e10,roughness:.8});
let plN=0;const plT=[];function plate(){if(plT.length>=14)return plT[plN++%14];const L='ABCDEFGHJKLMNPQRSTVWXYZ',r=n=>Math.floor(Math.random()*n),x=()=>L[r(23)];const t=canvas(256,56,g=>{g.fillStyle='#f4f4f0';g.fillRect(0,0,256,56);g.fillStyle='#12399a';g.fillRect(0,0,24,56);g.fillRect(232,0,24,56);g.fillStyle='#fff';g.font='700 15px Arial';g.textAlign='center';g.fillText('F',12,48);g.fillText('95',244,48);g.fillStyle='#111';g.font='700 40px Overpass,Arial';g.textBaseline='middle';g.fillText(`${x()}${x()}-${100+r(899)}-${x()}${x()}`,128,31)});const m=new T.MeshLambertMaterial({map:t});plT.push(m);return m}
const nmT={};const badge=k=>nmT[k]=nmT[k]||(()=>{const n=CAT[k].n.replace(/^(Peugeot|Renault|Dacia|Citroën|Volkswagen|Alpine|Porsche|BMW|Tesla) /,'').replace(/ (Hybrid|E-Tech|Propulsion|GTS|Carrera|de police).*| \d{3}$/,'').toUpperCase();const t=canvas(256,48,g=>{g.clearRect(0,0,256,48);g.fillStyle='#d6dade';g.font='600 34px Overpass,Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(n,128,26,250)});return new T.MeshStandardMaterial({map:t,transparent:true,metalness:.7,roughness:.3,depthWrite:false})})();
const wM=new T.Matrix4(),wQ=new T.Quaternion(),wE=new T.Euler(0,0,0,'YXZ'),wP=new T.Vector3(),wS=new T.Vector3();
export function corps(k,color){const G=geo(k),c=CAT[k],o=new T.Group();const m=bodyMat(k,color);const b=new T.Mesh(G.g,m);b.castShadow=b.receiveShadow=true;o.add(b);
 const n=c.f=='gt'||c.f=='cou'?10:c.ch>200?10:c.sg==2||c.sg==6?7:5;const w=new T.InstancedMesh(wheel(G.r,.215,n),whM,4);w.castShadow=true;w.frustumCulled=false;o.add(w);
 const fl=new T.Mesh(new T.BoxGeometry(c.l*.8,.16,c.L*.86),dkM);fl.position.y=.27;const det=new T.Group();o.add(det);det.add(fl);const well=new T.Mesh(new T.BoxGeometry(c.l*.62,.5,c.L*.8),dkM);well.position.y=.5;det.add(well);
 const pg=new T.PlaneGeometry(.52,.114);const pf=new T.Mesh(pg,plate()),pr=new T.Mesh(pg,pf.material);pf.position.set(0,.42,c.L/2+.016);pr.position.set(0,.5,-c.L/2-.014);pr.rotation.y=Math.PI;det.add(pf,pr);const bd=new T.Mesh(new T.PlaneGeometry(.42,.079),badge(k));bd.position.set(0,.66,-c.L/2-.012);bd.rotation.y=Math.PI;det.add(bd);
 const mi=[-1,1].map(s=>{const q=new T.Mesh(new T.SphereGeometry(.1,14,10).scale(.98,.62,.62),m.clone?new T.MeshStandardMaterial({color,roughness:.35,metalness:.3}):m);q.position.set(s*(c.l/2+.045),G.u.be+.07,G.u.co-.2);q.castShadow=true;det.add(q);return q});
 return{o,det,b,w,m,mi,pl:[pf,pr,bd],G,sp:0,own:0,wd:[0,0,0,0],flat:[0,0,0,0]}}
export function roues(v,st){const G=v.G,x=CAT[v.k].l/2-.13;for(let i=0;i<4;i++){const f=i<2,s=i%2?1:-1;wE.set(v.sp,(s<0?Math.PI:0)+(f?-st*.5:0),0);wQ.setFromEuler(wE);if(s<0)wQ.setFromEuler(wE.set(-v.sp,Math.PI+(f?-st*.5:0),0));const cam=v.wd[i];if(cam){wM.makeRotationZ(s*cam*.45);wQ.premultiply(new T.Quaternion().setFromRotationMatrix(wM))}wM.compose(wP.set(s*(x-cam*.08),G.r-v.flat[i]*.055+(v.su?v.su[i]:0),(f?G.zf:G.zr)-(cam*.09)),wQ,wS.set(1,1-v.flat[i]*.09,1));v.w.setMatrixAt(i,wM)}v.w.instanceMatrix.needsUpdate=true}
// ---- choc : (px,pz) point local, (dx,dz) direction de poussée locale, v m/s
export function choc(v,px,py,pz,dx,dz,sp){const c=CAT[v.k];if(!v.own){v.b.geometry=v.b.geometry.clone();v.own=1}const g=v.b.geometry,p=g.attributes.position,D=g.attributes.aD,a0=v.G.g.attributes.position;
 // les petites légères se plient plus que les grosses rigides ; énergie ~ v²
 const sou=1.25-.42*Math.min(1,(c.kg-1000)/1000)-(c.f=='suvc'||c.f=='suv'?.1:0)+(c.sg==2?.1:0);const e=Math.min(1,(sp/17)**1.55)*sou;const R=.42+1.05*e,dep=.62*e;let mx=0;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),ax=X-px,ay=(Y-py)*.75,az=Z-pz,d=Math.sqrt(ax*ax+ay*ay+az*az);if(d>R)continue;const k=(1-(d/R)**2)**1.6;const h1=rnd(Math.round(a0.getX(i)*9)*7.1+Math.round(a0.getZ(i)*9)*3.3+Math.round(a0.getY(i)*9)),pli=1+.55*Math.sin(d*17+h1*4)*Math.min(1,e*2);let m=dep*k*pli;const lim=.7*sou-Math.hypot(X-a0.getX(i),Z-a0.getZ(i));m=Math.min(m,Math.max(0,lim));const bk=(h1-.5)*dep*k*.35;p.setXYZ(i,X+dx*m+bk*.4,Y+(Y>.55?1:-.4)*dep*k*.22*Math.abs(dz)*(h1+.2)-Math.abs(dx)*dep*k*.05,Z+dz*m+bk*.3);D.setX(i,Math.min(1,D.getX(i)+k*(.18+e*1.15)));mx=Math.max(mx,m)}
 p.needsUpdate=D.needsUpdate=true;g.computeVertexNormals();
 // éléments qui cassent
 const out=[];if(Math.abs(dz)>.5){const q=dz<0?0:1;const s=v.pl[q];if(e>.16&&s.visible){s.position.z+=dz*dep*.8;s.rotation.z+=(rnd(px*31)-.5)*e*1.4;if(e>.45){s.visible=false;out.push(['plaque',s])}}if(q==1)v.pl[2].visible=e<.35&&v.pl[2].visible}
 v.mi.forEach((q,i)=>{const s=i?1:-1;if(q.visible&&Math.abs(px-s*c.l/2)<.5&&Math.abs(pz-q.position.z)<.9&&e>.12){q.visible=false;out.push(['retro',q])}});
 for(let i=0;i<4;i++){const wx=(i%2?1:-1)*(c.l/2-.13),wz=i<2?v.G.zf:v.G.zr;if(Math.hypot(px-wx,pz-wz)<.85&&e>.3){v.wd[i]=Math.min(1,v.wd[i]+e*.8);if(e>.42)v.flat[i]=1}}
 return{e,av:pz>c.L*.2,out,verre:e>.2&&(py>.7||e>.4)}}
export function neuf(v){v.b.geometry=v.G.g;v.own=0;v.wd=[0,0,0,0];v.flat=[0,0,0,0];for(const q of[...v.mi,...v.pl])q.visible=true;v.pl[0].position.set(0,.42,CAT[v.k].L/2+.016);v.pl[1].position.set(0,.5,-CAT[v.k].L/2-.014);v.pl[0].rotation.z=v.pl[1].rotation.z=0}
// accélération calée pour retrouver le 0 à 100 et la vitesse maxi constructeur
const AC={};export function accel(k,v){const c=CAT[k];let a=AC[k];if(!a){const P=c.ch*735.5*.86,m=c.kg+90,vm=c.v/3.6;const t100=(q)=>{let v=0,t=0;while(v<27.78&&t<30){const f=Math.min(9.4*q[0],P*q[0]/(m*Math.max(v,1)));v+=(f*(1-Math.min(1,v/vm)**40)-.12-q[1]*v*v)*.02;t+=.02}return t};const cd=.00011;let lo=.3,hi=3;if(!c.s)lo=hi=1;else for(let i=0;i<24;i++){const q=(lo+hi)/2;t100([q,cd])>c.s?lo=q:hi=q}a=AC[k]={P,m,vm,q:(lo+hi)/2,cd}}return Math.min(9.4*a.q,a.P*a.q/(a.m*Math.max(v,1)))*Math.max(0,1-Math.min(1,v/a.vm)**40)-.12-a.cd*v*v}
