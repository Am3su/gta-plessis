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
 const Z=[];const nz=46;for(let i=0;i<=nz;i++){const u=i/nz*2-1;Z.push(b*Math.sign(u)*(1-Math.pow(1-Math.abs(u),1.45)))}
 const plan=z=>{const e=Math.max(0,(Math.abs(z)-(b-.62))/.62);return 1-.2*Math.pow(e,2.6)-.0*e};
 const P=[],A=[],I=[];const NS=17;// demi-section
 for(const z of Z){const t=T0(z),hw=w*plan(z),y0=.2+.1*sm(b-.35,b,Math.abs(z));const cab=Math.max(0,t-be*1.0);const sec=[];const sh=Math.min(be-.02,t-.05);
  sec.push([hw*.9,y0]);sec.push([hw*.975,y0+.05]);sec.push([hw*.995,mix(y0,sh,.35)]);sec.push([hw,mix(y0,sh,.55)]);sec.push([hw*.992,mix(y0,sh,.78)]);sec.push([hw*.978,mix(y0,sh,.93)]);sec.push([hw*.955,sh]);
  if(cab>.03){const ti=f.van?.07:.2;for(const q of[.12,.35,.6,.82,.94])sec.push([hw*(.935-ti*Math.min(1,cab/.55)*Math.pow(q,1.15)),mix(sh+.02,t-.05,q)]);const rx=hw*(.935-ti*Math.min(1,cab/.55));sec.push([rx*.94,t-.028],[rx*.82,t-.01],[rx*.55,t+.004],[rx*.27,t+.01],[0,t+.012])}
  else{for(const[q,h]of[[.93,.012],[.88,.026],[.8,.036],[.7,.042],[.6,.047],[.48,.051],[.36,.054],[.24,.056],[.12,.0575],[0,.058]])sec.push([hw*q,sh+(t-sh)*Math.min(1,h/.05)])}
  for(let s=-1;s<=1;s+=2)for(let i=0;i<NS;i++){const[x,y]=sec[s<0?i:NS-1-i];P.push(-s*x*-1,y,z);A.push(t)}}
 const M=NS*2;for(let i=0;i<Z.length-1;i++)for(let j=0;j<M-1;j++){const a=i*M+j,q=a+M;I.push(a,q,a+1,a+1,q,q+1)}
 // fermeture des extrémités
 for(const[i,s]of[[0,1],[Z.length-1,-1]]){const o=P.length/3;P.push(0,.42,Z[i]);A.push(.5);for(let j=0;j<M-1;j++){const a=i*M+j;s>0?I.push(o,a,a+1):I.push(o,a+1,a)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('aP',new T.Float32BufferAttribute(P.slice(),3));g.setAttribute('aT',new T.Float32BufferAttribute(A,1));g.setAttribute('aD',new T.BufferAttribute(new Float32Array(A.length),1));g.setIndex(I);g.computeVertexNormals();
 // vérifie le sens des faces
 {const n=g.attributes.normal;let s=0;for(let i=0;i<n.count;i++)s+=n.getX(i)*P[i*3];if(s<0){for(let i=0;i<I.length;i+=3){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}g.setIndex(I);g.computeVertexNormals()}}
 g.setAttribute('aN',g.attributes.normal.clone());
 return GE[k]={g,u:{b,w,H,co,rf,rr,re,ho,be,zf,zr,r,van:f.van?1:0},zf,zr,r}}
// peinture, vitrages, phares et joints dessinés au pixel, selon la position d'origine de la tôle
const frag=`
varying vec3 vP;varying vec3 vN0;varying float vT;varying float vD;uniform vec4 U1,U2,U3;uniform vec4 U4;uniform vec3 uL;
float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
float bx(vec2 p,vec2 a,vec2 b){vec2 d=min(p-a,b-p);return min(d.x,d.y);}
float cr(vec2 p){vec2 i=floor(p);float m=9.,n=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 g=vec2(x,y);vec2 q=g+vec2(hh(i+g),hh(i+g+7.7))-fract(p);float d=dot(q,q);if(d<m){n=m;m=d;}else if(d<n)n=d;}return n-m;}`;
export function bodyMat(k,color){const u=geo(k).u,c=CAT[k];const m=new T.MeshPhysicalMaterial({color,roughness:.34,metalness:.3,clearcoat:1,clearcoatRoughness:.06,side:T.DoubleSide});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{U1:{value:new T.Vector4(u.b,u.w,u.H,u.co)},U2:{value:new T.Vector4(u.rf,u.rr,u.re,u.ho)},U3:{value:new T.Vector4(u.be,u.zf,u.zr,u.r)},U4:{value:new T.Vector4(c.sg,u.van,c.e=='électrique'?1:0,k=='police'?1:0)},uL:LUM});
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aP;attribute vec3 aN;attribute float aT;attribute float aD;varying vec3 vP;varying vec3 vN0;varying float vT;varying float vD;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=aP;vN0=aN;vT=aT;vD=aD;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+frag).replace('#include <color_fragment>',`#include <color_fragment>
float b=U1.x,wd=U1.y,H=U1.z,co=U1.w,rf=U2.x,rr=U2.y,re=U2.z,ho=U2.w,be=U3.x,sgn=U4.x;float x=abs(vP.x),y=vP.y,z=vP.z;vec3 n0=normalize(vN0);float sd=smoothstep(.52,.6,abs(n0.x));
float da=min(length(vec2(z-U3.y,y-U3.w)),length(vec2(z-U3.z,y-U3.w)));if(da<U3.w+.045&&x>wd*.55)discard;
vec3 pc=diffuseColor.rgb;float gl=0.,blk=0.,lamp=0.,rouge=0.,chr=0.;float fw=.004;
// passages de roue et bas de caisse
bool bv=sgn==0.||sgn==2.||sgn==6.;if((bv&&da<U3.w+.095&&x>wd*.6)||y<.27)blk=1.;
// vitres latérales
float yb=be+.035,yt=vT-.085;float gs=min(y-yb,yt-y);float zb=mix(re,rr,.42)+.05,zf=co-.02;gs=min(gs,min(z-zb,zf-z));float bp=mix(rf,rr,.46);gs=min(gs,abs(z-bp)-.035);if(U4.y>.5&&z<bp-.1)gs=min(gs,U4.z>.5?z-(rr+.25):-1.);if(gs>0.&&sd>.5)gl=1.;else if(gs>-.028&&sd>.5&&y>be+.005&&y<vT-.055)blk=1.;
// pare-brise et lunette
float wx=wd*.80-.1*(y-be);float ws=min(min(z-(rf+.05),(co-.035)-z),wx-x);if(sd<.5&&y>ho&&ws>0.)gl=1.;else if(sd<.5&&y>ho&&ws>-.03&&z>rf)blk=1.;
float rw=min(min(z-(re+.03),(rr-.06)-z),wx-.02-x);if(sd<.5&&y>be+.02&&rw>0.)gl=1.;else if(sd<.5&&y>be+.0&&rw>-.03&&z<rr)blk=1.;
// joints de portes, capot, hayon
float ln=0.;if(sd>.5&&y>.3&&y<be+.03){float d1=abs(z-(co-.13+.1*(y-.5))),d2=abs(z-bp),d3=abs(z-(U3.z+U3.w+.02+max(0.,y-.55)*-.55));ln=max(ln,1.-smoothstep(.003,.007,min(d1,min(d2,d3))));if(abs(y-.33)<.004&&z<co&&z>U3.z+.3)ln=1.;}
if(sd<.55&&z>co&&z<b-.16){ln=max(ln,1.-smoothstep(.003,.007,abs(x-wd*.76)));}if(z>b-.45&&abs(z-(b-.15))<.004&&y>ho-.2)ln=1.;if(z<re&&abs(x-wd*.72)<.004&&y<be&&y>.5)ln=1.;
// poignées
if(sd>.5&&abs(y-(be-.1))<.014&&(abs(z-(bp+.14))<.085||abs(z-(U3.z+U3.w+.12))<.085)){ln=.5;}
// avant
vec2 q=vec2(x,y);if(z>b-.42){float lt=-1.;float y1=ho-.12;
 if(sgn==0.)lt=max(bx(q,vec2(wd*.52,y1-.07),vec2(wd*.95,y1+.025)),bx(q,vec2(wd*.8,.33),vec2(wd*.84,y1)));
 else if(sgn==1.)lt=max(bx(q,vec2(wd*.5,y1-.05),vec2(wd*.93,y1+.03)),bx(q,vec2(wd*.68,.36),vec2(wd*.8,.5)));
 else if(sgn==2.)lt=max(bx(q,vec2(wd*.55,y1-.06),vec2(wd*.94,y1+.02)),-1.);
 else if(sgn==3.)lt=bx(q,vec2(wd*.56,y1-.045),vec2(wd*.95,y1+.015));
 else if(sgn==4.)lt=min(bx(q,vec2(wd*.5,y1-.085),vec2(wd*.9,y1+.04)),1.);
 else if(sgn==5.)lt=.085-length((q-vec2(wd*.68,y1-.04))*vec2(1.,1.15));
 else if(sgn==6.)lt=max(bx(q,vec2(wd*.6,y1-.02),vec2(wd*.95,y1+.035)),bx(q,vec2(wd*.8,y1-.12),vec2(wd*.95,y1-.04)));
 else if(sgn==7.)lt=bx(q,vec2(wd*.5,y1-.045),vec2(wd*.94,y1+.03));
 else lt=.1-length((q-vec2(wd*.72,y1+.0))*vec2(1.,.95));
 if(lt>0.)lamp=1.;else if(lt>-.012)blk=1.;
 float gy0=.33,gy1=y1-.12;float gx=sgn==3.||sgn==4.||sgn==5.?wd*.55:wd*.62;float gb=bx(q,vec2(-1.,gy0),vec2(gx,sgn==3.||sgn==5.?gy0+.1:sgn==8.?gy0+.13:gy1));if(gb>0.&&lamp<.5){blk=1.;if(mod(y*55.,1.)<.3||(sgn==0.&&mod((x+y)*46.,1.)<.25))chr=.35;}
 if(sgn==7.&&abs(y-(gy1+.012))<.006&&x<wd*.5){pc=vec3(.6,.02,.03);}}
// arrière
if(z<-b+.3&&y>.3){float lt=-1.;float y1=be-.13;
 if(sgn==0.)lt=bx(q,vec2(wd*.3,y1-.03),vec2(wd*.95,y1+.05));else if(sgn==1.||sgn==7.)lt=bx(q,vec2(wd*.5,y1-.05),vec2(wd*.96,y1+.05));else if(sgn==2.||sgn==6.)lt=max(bx(q,vec2(wd*.62,y1-.0),vec2(wd*.96,y1+.06)),bx(q,vec2(wd*.82,y1-.12),vec2(wd*.96,y1)));else if(sgn==3.||sgn==8.)lt=bx(q,vec2(-1.,y1-.01),vec2(wd*.95,y1+.035));else if(sgn==5.)lt=.09-length(q-vec2(wd*.74,y1-.02));else lt=bx(q,vec2(wd*.76,y1-.16),vec2(wd*.95,y1+.05));
 if(U4.y>.5)lt=bx(q,vec2(wd*.86,y1-.2),vec2(wd*.98,y1+.12));if(lt>0.)rouge=1.;else if(lt>-.01)blk=1.;if(y<.42)blk=1.;if(sgn==0.&&y>y1-.03&&y<y1+.05&&x<wd*.3)blk=1.;}
// livrée de police
if(U4.w>.5&&sd>.5&&y>.5&&y<be-.02){float s=y-.5;if(s<.1)pc=vec3(.02,.09,.42);else if(s>.125&&s<.16)pc=vec3(.75,.02,.03);}
// dégâts : rayures, tôle nue, verre étoilé
float dm=clamp(vD,0.,1.);float nz=vn(vP.zy*vec2(26.,60.)+vP.x*9.)*.6+vn(vP.zy*90.+vP.x*31.)*.4;float scr=smoothstep(1.08,1.3,nz+dm*.55)*step(.04,dm);
diffuseColor.rgb=pc;float ro=roughness,me=metalness;
if(blk>.5){diffuseColor.rgb=vec3(.022);if(chr>.1)diffuseColor.rgb=vec3(.06);}
if(ln>0.)diffuseColor.rgb*=1.-.85*ln;
if(scr>0.&&gl<.5&&lamp<.5)diffuseColor.rgb=mix(diffuseColor.rgb,mix(pc*.35+vec3(.09),vec3(.05,.04,.035),step(.6,vn(vP.zy*140.))),scr*.75);
float dead=smoothstep(.34,.4,dm);
if(gl>.5){diffuseColor.rgb=vec3(.012,.016,.019);if(dm>.12){float c1=1.-smoothstep(.0,.055,cr(vP.zy*vec2(24.)+vP.x*17.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.78,.8),c1*smoothstep(.12,.4,dm)*.85);if(dm>.62&&hh(floor((vP.zy+vP.x)*22.))<dm*.8)diffuseColor.rgb=vec3(.004);}}
if(lamp>.5){diffuseColor.rgb=mix(vec3(.75,.8,.84)*(.55+.45*step(.35,fract(x*17.))),vec3(.05),dead);}
if(rouge>.5){diffuseColor.rgb=mix(vec3(.42,.008,.012)*(.75+.25*step(.3,fract(y*38.))),vec3(.05,.01,.01),dead);}`)
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness;if(gl>.5)roughnessFactor=.04;if(blk>.5)roughnessFactor=.6;if(scr>.3)roughnessFactor=.7;')
 .replace('#include <metalnessmap_fragment>','float metalnessFactor=metalness;if(gl>.5||blk>.5||lamp>.5||rouge>.5)metalnessFactor=0.;')
 .replace('#include <emissivemap_fragment>','if(lamp>.5&&dead<.5)totalEmissiveRadiance+=vec3(1.,.95,.84)*uL.x;if(rouge>.5&&dead<.5)totalEmissiveRadiance+=vec3(1.,.02,.02)*uL.y;')
 .replace('#include <clearcoat_normal_fragment_begin>','#include <clearcoat_normal_fragment_begin>').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nif(blk>.5||scr>.35)material.clearcoat=0.;')};
 m.customProgramCacheKey=()=>'auto3';return m}
// roue à branches
const wheelG={};const tyM=new T.MeshStandardMaterial({color:0x17181a,roughness:.85}),riM=new T.MeshStandardMaterial({color:0xb9bec4,roughness:.25,metalness:.85}),bkM=new T.MeshStandardMaterial({color:0x0b0c0e,roughness:.9});
function wheel(r,wd,n){const k=r+'_'+n;if(wheelG[k])return wheelG[k];const p=[],c=[];const add=(g,hex)=>{g=g.index?g.toNonIndexed():g;const q=new T.Color(hex),m=g.attributes.position.count;for(let i=0;i<m*3;i++)p.push(g.attributes.position.array[i]);for(let i=0;i<m;i++)c.push(q.r,q.g,q.b)};const R=(a)=>a.rotateZ(-Math.PI/2);
 add(R(new T.LatheGeometry([[r*.68,-wd/2],[r*.93,-wd/2],[r,-wd/2+.025],[r,wd/2-.025],[r*.93,wd/2],[r*.68,wd/2]].map(a=>new T.Vector2(...a)),26)),'#141517');add(R(new T.CylinderGeometry(r*.69,r*.69,wd*.8,22)),'#0c0d0f');add(R(new T.TorusGeometry(r*.67,.014,6,28).rotateX(Math.PI/2).translate(0,wd/2-.008,0)),'#c4c9ce');
 for(let i=0;i<n;i++){const s=new T.BoxGeometry(.03,r*.6,.045+(.02*(i%2)));s.translate(0,r*.36,0);s.rotateX(i/n*Math.PI*2);s.translate(wd/2-.02,0,0);add(s,'#b7bcc2')}add(R(new T.CylinderGeometry(r*.13,r*.13,.04,12).translate(0,wd/2-.01,0)),'#3a3e43');
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return wheelG[k]=g}
const whM=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.45}),dkM=new T.MeshStandardMaterial({color:0x0d0e10,roughness:.8});
let plN=0;const plT=[];function plate(){if(plT.length>=14)return plT[plN++%14];const L='ABCDEFGHJKLMNPQRSTVWXYZ',r=n=>Math.floor(Math.random()*n),x=()=>L[r(23)];const t=canvas(256,56,g=>{g.fillStyle='#f4f4f0';g.fillRect(0,0,256,56);g.fillStyle='#12399a';g.fillRect(0,0,24,56);g.fillRect(232,0,24,56);g.fillStyle='#fff';g.font='700 15px Arial';g.textAlign='center';g.fillText('F',12,48);g.fillText('95',244,48);g.fillStyle='#111';g.font='700 40px Overpass,Arial';g.textBaseline='middle';g.fillText(`${x()}${x()}-${100+r(899)}-${x()}${x()}`,128,31)});const m=new T.MeshLambertMaterial({map:t});plT.push(m);return m}
const nmT={};const badge=k=>nmT[k]=nmT[k]||(()=>{const n=CAT[k].n.replace(/^(Peugeot|Renault|Dacia|Citroën|Volkswagen|Alpine|Porsche|BMW|Tesla) /,'').replace(/ (Hybrid|E-Tech|Propulsion|GTS|Carrera|de police).*| \d{3}$/,'').toUpperCase();const t=canvas(256,48,g=>{g.clearRect(0,0,256,48);g.fillStyle='#d6dade';g.font='600 34px Overpass,Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(n,128,26,250)});return new T.MeshStandardMaterial({map:t,transparent:true,metalness:.7,roughness:.3,depthWrite:false})})();
const wM=new T.Matrix4(),wQ=new T.Quaternion(),wE=new T.Euler(0,0,0,'YXZ'),wP=new T.Vector3(),wS=new T.Vector3();
export function corps(k,color){const G=geo(k),c=CAT[k],o=new T.Group();const m=bodyMat(k,color);const b=new T.Mesh(G.g,m);b.castShadow=b.receiveShadow=true;o.add(b);
 const n=c.f=='gt'||c.f=='cou'?10:c.ch>200?10:c.sg==2||c.sg==6?7:5;const w=new T.InstancedMesh(wheel(G.r,.215,n),whM,4);w.castShadow=true;w.frustumCulled=false;o.add(w);
 const fl=new T.Mesh(new T.BoxGeometry(c.l*.8,.16,c.L*.86),dkM);fl.position.y=.27;o.add(fl);const well=new T.Mesh(new T.BoxGeometry(c.l*.62,.5,c.L*.8),dkM);well.position.y=.5;o.add(well);
 const pg=new T.PlaneGeometry(.52,.114);const pf=new T.Mesh(pg,plate()),pr=new T.Mesh(pg,pf.material);pf.position.set(0,.4,c.L/2+.012);pr.position.set(0,.5,-c.L/2-.014);pr.rotation.y=Math.PI;o.add(pf,pr);const bd=new T.Mesh(new T.PlaneGeometry(.42,.079),badge(k));bd.position.set(0,.66,-c.L/2-.012);bd.rotation.y=Math.PI;o.add(bd);
 const mi=[-1,1].map(s=>{const q=new T.Mesh(new T.SphereGeometry(.1,10,8).scale(1.05,.72,.62),m.clone?new T.MeshStandardMaterial({color,roughness:.35,metalness:.3}):m);q.position.set(s*(c.l/2+.06),G.u.be+.06,G.u.co-.2);q.castShadow=true;o.add(q);return q});
 return{o,b,w,m,mi,pl:[pf,pr,bd],G,sp:0,own:0,wd:[0,0,0,0],flat:[0,0,0,0]}}
export function roues(v,st){const G=v.G,x=CAT[v.k].l/2-.13;for(let i=0;i<4;i++){const f=i<2,s=i%2?1:-1;wE.set(v.sp,(s<0?Math.PI:0)+(f?-st*.5:0),0);wQ.setFromEuler(wE);if(s<0)wQ.setFromEuler(wE.set(-v.sp,Math.PI+(f?-st*.5:0),0));const cam=v.wd[i];if(cam){wM.makeRotationZ(s*cam*.45);wQ.premultiply(new T.Quaternion().setFromRotationMatrix(wM))}wM.compose(wP.set(s*(x-cam*.08),G.r-v.flat[i]*.055,(f?G.zf:G.zr)-(cam*.09)),wQ,wS.set(1,1-v.flat[i]*.09,1));v.w.setMatrixAt(i,wM)}v.w.instanceMatrix.needsUpdate=true}
// ---- choc : (px,pz) point local, (dx,dz) direction de poussée locale, v m/s
export function choc(v,px,py,pz,dx,dz,sp){const c=CAT[v.k];if(!v.own){v.b.geometry=v.b.geometry.clone();v.own=1}const g=v.b.geometry,p=g.attributes.position,D=g.attributes.aD,a0=g.attributes.aP;
 // les petites légères se plient plus que les grosses rigides ; énergie ~ v²
 const sou=1.25-.42*Math.min(1,(c.kg-1000)/1000)-(c.f=='suvc'||c.f=='suv'?.1:0)+(c.sg==2?.1:0);const e=Math.min(1,(sp/17)**1.55)*sou;const R=.42+1.05*e,dep=.62*e;let mx=0;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),ax=X-px,ay=(Y-py)*.75,az=Z-pz,d=Math.sqrt(ax*ax+ay*ay+az*az);if(d>R)continue;const k=(1-(d/R)**2)**1.6;const h1=rnd(Math.round(a0.getX(i)*9)*7.1+Math.round(a0.getZ(i)*9)*3.3+Math.round(a0.getY(i)*9)),pli=1+.55*Math.sin(d*17+h1*4)*Math.min(1,e*2);let m=dep*k*pli;const lim=.7*sou-Math.hypot(X-a0.getX(i),Z-a0.getZ(i));m=Math.min(m,Math.max(0,lim));const bk=(h1-.5)*dep*k*.35;p.setXYZ(i,X+dx*m+bk*.4,Y+(Y>.55?1:-.4)*dep*k*.22*Math.abs(dz)*(h1+.2)-Math.abs(dx)*dep*k*.05,Z+dz*m+bk*.3);D.setX(i,Math.min(1,D.getX(i)+k*(.18+e*1.15)));mx=Math.max(mx,m)}
 p.needsUpdate=D.needsUpdate=true;g.computeVertexNormals();
 // éléments qui cassent
 const out=[];if(Math.abs(dz)>.5){const q=dz<0?0:1;const s=v.pl[q];if(e>.16&&s.visible){s.position.z+=dz*dep*.8;s.rotation.z+=(rnd(px*31)-.5)*e*1.4;if(e>.45){s.visible=false;out.push(['plaque',s])}}if(q==1)v.pl[2].visible=e<.35&&v.pl[2].visible}
 v.mi.forEach((q,i)=>{const s=i?1:-1;if(q.visible&&Math.abs(px-s*c.l/2)<.5&&Math.abs(pz-q.position.z)<.9&&e>.12){q.visible=false;out.push(['retro',q])}});
 for(let i=0;i<4;i++){const wx=(i%2?1:-1)*(c.l/2-.13),wz=i<2?v.G.zf:v.G.zr;if(Math.hypot(px-wx,pz-wz)<.85&&e>.3){v.wd[i]=Math.min(1,v.wd[i]+e*.8);if(e>.42)v.flat[i]=1}}
 return{e,av:pz>c.L*.2,out,verre:e>.2&&(py>.7||e>.4)}}
export function neuf(v){v.b.geometry=v.G.g;v.own=0;v.wd=[0,0,0,0];v.flat=[0,0,0,0];for(const q of[...v.mi,...v.pl])q.visible=true;v.pl[0].position.set(0,.4,CAT[v.k].L/2+.012);v.pl[1].position.set(0,.5,-CAT[v.k].L/2-.014);v.pl[0].rotation.z=v.pl[1].rotation.z=0}
// accélération calée pour retrouver le 0 à 100 et la vitesse maxi constructeur
const AC={};export function accel(k,v){const c=CAT[k];let a=AC[k];if(!a){const P=c.ch*735.5*.86,m=c.kg+90,vm=c.v/3.6;const t100=(q)=>{let v=0,t=0;while(v<27.78&&t<30){const f=Math.min(9.4*q[0],P*q[0]/(m*Math.max(v,1)));v+=(f*(1-Math.min(1,v/vm)**40)-.12-q[1]*v*v)*.02;t+=.02}return t};const cd=.00011;let lo=.3,hi=3;for(let i=0;i<24;i++){const q=(lo+hi)/2;t100([q,cd])>c.s?lo=q:hi=q}a=AC[k]={P,m,vm,q:(lo+hi)/2,cd}}return Math.min(9.4*a.q,a.P*a.q/(a.m*Math.max(v,1)))*Math.max(0,1-Math.min(1,v/a.vm)**40)-.12-a.cd*v*v}
