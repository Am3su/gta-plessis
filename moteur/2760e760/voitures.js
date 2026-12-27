// Voitures : catalogue (puissance, 0 à 100, vitesse maxi, masse), modèles détaillés, tôle déformable, portières, feux.
// Modèles : projet CARLA (licence CC-BY), allégés et remis en matière pour ce jeu.
import * as T from 'three';
import {W,hAt,canvas,rnd} from './monde.js';
import {poste} from './cockpit.js';
import {PETIT} from './rendu.js';
import {RELIEF} from './matieres.js';
import {META} from './autos_meta.js';
const TEL=matchMedia('(pointer:coarse)').matches||/[?&]tel/.test(location.search);
// n nom, e énergie, ch puissance, s 0-100, v vitesse maxi km/h, kg masse, w fréquence dans la rue, p prix de location dans le jeu, po style de poste de conduite
export const CAT={
 c3:{n:'Citroën C3 1.6 110',e:'essence',ch:109,s:10.6,v:190,kg:1120,w:13,p:24,po:'c3'},
 micra:{n:'Nissan Micra 1.2 80',e:'essence',ch:80,s:13.7,v:170,kg:940,w:11,p:22,po:'sandero'},
 leon:{n:'Seat Leon 1.4 TSI 150',e:'essence',ch:150,s:8.0,v:215,kg:1190,w:11,p:48,po:'golf'},
 mini:{n:'Mini Cooper S 178',e:'essence',ch:178,s:6.8,v:235,kg:1250,w:8,p:70,po:'r5'},
 a2:{n:'Audi A2 1.4 75',e:'essence',ch:75,s:12.3,v:173,kg:895,w:6,p:20,po:'clio'},
 gt:{n:'BMW Série 2 Gran Tourer 218i 136',e:'essence',ch:136,s:9.5,v:205,kg:1450,w:8,p:62,po:'m2'},
 etron:{n:'Audi e-tron 55 quattro 408',e:'électrique',ch:408,s:5.7,v:200,kg:2490,w:5,p:150,po:'p3008'},
 m3:{n:'Tesla Model 3 Propulsion 283',e:'électrique',ch:283,s:6.1,v:201,kg:1765,w:8,p:95,po:'modely'},
 prius:{n:'Toyota Prius 122',e:'hybride',ch:122,s:10.6,v:180,kg:1375,w:7,p:44,po:'twingo'},
 cla:{n:'Mercedes Classe C Coupé 184',e:'essence',ch:184,s:7.9,v:239,kg:1505,w:4,p:120,po:'m2'},
 tt:{n:'Audi TT 2.0 TFSI 211',e:'essence',ch:211,s:6.1,v:245,kg:1260,w:3,p:110,po:'a110'},
 patrol:{n:'Nissan Patrol V8 400',e:'essence',ch:400,s:6.6,v:210,kg:2750,w:2.5,p:180,po:'duster'},
 sprinter:{n:'Mercedes Sprinter 314 CDI',e:'diesel',ch:143,s:14.5,v:156,kg:2200,w:6,p:55,po:'kangoo'},
 t2:{n:'Volkswagen Combi 1500',e:'essence',ch:44,s:37,v:105,kg:1070,w:1.5,p:90,po:'kangoo'},
 bus:{n:'Bus Val Parisis',e:'diesel',ch:150,s:24,v:100,kg:5200,w:0,p:0,po:'kangoo',bus:1},
 police:{n:'Seat Leon de police 290',e:'essence',ch:290,s:5.9,v:250,kg:1400,w:0,p:0,po:'golf',mod:'leon'}};
export const ALIAS={p208:'micra',clio:'c3',sandero:'a2',p2008:'leon',p3008:'gt',modely:'m3',r5:'mini',twingo:'prius',duster:'patrol',kangoo:'sprinter',golf:'leon',a290:'mini',a110:'tt',m2:'cla',p911:'cla'};
const mod=k=>CAT[k].mod||k;
for(const k in CAT){const c=CAT[k],u=META[mod(k)].u;c.L=u.av-u.ar;c.l=u.w*2;c.H=u.H;c.f=c.bus?'van':k=='sprinter'||k=='t2'?'van':c.H>1.62?'suvc':'cit';c.sg=0;u.zp=META[mod(k)].po[0];u.van=c.f=='van'?1:0}
const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
export const LUM={value:new T.Vector3(.25,.12,0)};
// ---------- chargement : un véhicule arrive en une fois (maillages et textures), puis tous ceux qui l'attendent se dessinent
const MO={};let ANI=TEL?4:8;
const image=async u=>{const im=new Image();im.src=u;await im.decode();return im};
export function charge(k0){const k=mod(k0);if(MO[k])return MO[k].p;const m=MO[k]={ok:0,att:[]};return m.p=(async()=>{const q=TEL?'p':'';const[r,...I]=await Promise.all([fetch('autos/'+k+'.bin').then(r=>{if(!r.ok)throw k;return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}),...['d','m','n'].map(t=>image(`autos/${k}_${t}${q}.webp`))]);
  const n=new DataView(r).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(r,4,n))),o=4+n;const geo=d=>{const g=new T.BufferGeometry(),P=new Int16Array(r,o+d.p,d.v*4),p=new Float32Array(d.v*3);for(let i=0;i<d.v;i++)for(let c=0;c<3;c++)p[i*3+c]=P[i*4+c]/8000;const a=new T.BufferAttribute(p,3),il=new T.InterleavedBuffer(new Int8Array(r,o+d.n,d.v*4),4);g.setAttribute('position',a);g.setAttribute('aP',a);g.setAttribute('normal',new T.InterleavedBufferAttribute(il,3,0,true));g.setAttribute('aC',new T.InterleavedBufferAttribute(il,1,3,false));g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(r,o+d.u,d.v*2),2,true));g.setIndex(new T.BufferAttribute(new Uint16Array(r,o+d.x,d.i),1));g.computeBoundingSphere();return g};
  for(const n of['corps','hab','verre','roue'])m[n]=H.p[n].map(geo);const tx=(i,s)=>{const t=new T.Texture(I[i]);t.colorSpace=s?T.SRGBColorSpace:T.NoColorSpace;t.flipY=false;t.anisotropy=ANI;t.needsUpdate=true;return t};m.tD=tx(0,1);m.tM=tx(1);m.tN=tx(2);m.ok=1;for(const f of m.att.splice(0))f();return m})().catch(e=>{console.warn('véhicule',k,e);delete MO[k];throw e})}
export const pret=k=>!!MO[mod(k)]?.ok;
export async function chargeTout(l){for(const k of l)await charge(k).catch(()=>{})}
const VIDE=new T.BufferGeometry();VIDE.setAttribute('position',new T.Float32BufferAttribute([0,0,0],3));VIDE.boundingSphere=new T.Sphere(new T.Vector3(),.1);
// ---------- matières
const TX0=(()=>{const t=new T.DataTexture(new Uint8Array([120,120,120,255]),1,1);t.needsUpdate=true;return t})();
const COMV='#include <common>\nattribute vec3 aP;attribute float aC,aD;varying vec3 vP,vNl;varying float vC,vD;varying vec2 vU;',DEBV='#include <begin_vertex>\nvP=aP;vNl=normal;vC=aC;vD=aD;vU=uv;';
const COMF=`#include <common>
varying vec3 vP,vNl;varying float vC,vD;varying vec2 vU;uniform sampler2D tD,tM,tN;uniform vec3 uPo,uL;uniform vec4 uD1,uFx,uRo;uniform vec2 uD2,uCa;uniform float uSa,uLi;
float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
float cr(vec2 p){vec2 i=floor(p);float m=9.,n=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 g=vec2(x,y);vec2 q=g+vec2(hh(i+g),hh(i+g+7.7))-fract(p);float d=dot(q,q);if(d<m){n=m;m=d;}else if(d<n)n=d;}return n-m;}
// contour de la portière avant : uD1 = arrière, avant, bas, ceinture ; uD2 = haut du montant
bool porte(vec3 p){if(abs(p.x)<uRo.w*.52||p.y<uD1.z||p.z<uD1.x)return false;float za=p.y<uD1.w?uD1.y:mix(uD1.y,uD2.x,(p.y-uD1.w)/(uD2.y-uD1.w));return p.z<za&&p.y<uD2.y;}
void coupe(vec3 p){if(uPo.x+uPo.y+abs(uPo.z)>.5){bool pt=porte(p);if(uPo.z==0.){if(pt&&((p.x>0.&&uPo.x>.5)||(p.x<0.&&uPo.y>.5)))discard;}else if(!pt||p.x*uPo.z<0.)discard;}}
`+RELIEF;
const unis=(m,k)=>{const a=META[mod(k)],u=a.u,p=a.po;m.U={tD:{value:TX0},tM:{value:TX0},tN:{value:TX0},uPo:{value:new T.Vector3()},uL:LUM,uFx:{value:new T.Vector4(0,0,0,0)},uSa:{value:.15+.7*Math.random()},uLi:{value:k=='police'?1:k=='bus'?2:0},uD1:{value:new T.Vector4(p[0],p[1],p[2],p[3])},uD2:{value:new T.Vector2(p[4],p[5])},uCa:{value:new T.Vector2(u.re,u.co-.05)},uRo:{value:new T.Vector4(u.zf,u.zr,u.r,u.w)}};const M=MO[mod(k)];const f=()=>{const M=MO[mod(k)];m.U.tD.value=M.tD;m.U.tM.value=M.tM;m.U.tN.value=M.tN};M?.ok?f():(charge(k).catch(()=>{}),MO[mod(k)]?.att.push(f));m.pcl=k};
export function bodyMat(k,color,verre=0){const m=verre?new T.MeshPhysicalMaterial({color:0x10171a,roughness:.02,metalness:0,transparent:true,depthWrite:false,side:T.FrontSide,ior:1.5}):new T.MeshPhysicalMaterial({color,roughness:.4,metalness:.3,clearcoat:1,clearcoatRoughness:.03,side:T.DoubleSide});unis(m,k);
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,m.U);s.vertexShader=s.vertexShader.replace('#include <common>',COMV).replace('#include <begin_vertex>',DEBV);
  s.fragmentShader=(verre?'#define VITRE\n':'')+s.fragmentShader.replace('#include <common>',COMF).replace('#include <color_fragment>',verre?`coupe(vP);float dm=clamp(vD,0.,1.),fis=0.;bool opt=vC>8.5;vec3 gc=opt?vec3(.30,.32,.34):diffuseColor.rgb;if(dm>.12){float c1=1.-smoothstep(.0,.055,cr(vP.zy*vec2(24.)+vP.x*17.));fis=c1*smoothstep(.12,.4,dm)*.85;gc=mix(gc,vec3(.72,.78,.8),fis);if(dm>.62&&hh(floor((vP.zy+vP.x)*22.))<dm*.8)discard;}
float sal=uSa*(.25*vn(vP.zy*vec2(2.,7.)+vP.x*3.)+.5*smoothstep(.55,.1,vn(vP.xz*2.+vP.y)));diffuseColor.rgb=mix(gc,vec3(.23,.20,.165),sal*.5);diffuseColor.a=opt?.10:clamp(.40+fis+.10*sal,0.,1.);`:`coupe(vP);
vec4 ta=texture2D(tD,vU),tb=texture2D(tM,vU);float px=max(max(fwidth(vP.x),fwidth(vP.y)),fwidth(vP.z))+1e-5;float pt=smoothstep(.15,.35,tb.r);bool lam=vC>.5&&vC<4.5,ded=false;{vec3 nl=normalize(vNl)*(gl_FrontFacing?1.:-1.),d=vec3(vP.x,vP.y-uD1.w*.75,vP.z*.25);ded=abs(vP.x)<uRo.w*1.03&&vP.y>uD1.z&&vP.z>uCa.x&&vP.z<uCa.y&&dot(nl,normalize(d))<-.30;}vec3 pc=diffuseColor.rgb;
if(uLi>.5&&uLi<1.5){pc=vec3(.80,.82,.84);if(abs(vP.x)>uRo.w*.80&&vP.y>.42){float s=vP.y-.10*sin(vP.z*.6);if(s>.50&&s<.70)pc=vec3(.015,.07,.36);else if(s>.72&&s<.75)pc=vec3(.62,.02,.03);}if(vP.y>1.2&&abs(vP.x)<.5)pc=vec3(.80,.82,.84);}
if(uLi>1.5){pc=vec3(.76,.79,.80);float w=.55+.33*sin(vP.z*.55+1.1)+.06*vP.z;if(vP.y<w+.35)pc=vec3(.012,.23,.44);if(abs(vP.y-w-.37)<.035)pc=vec3(.35,.62,.10);}
// paillettes du vernis
pc+=pc*step(.982,hh(floor(vP.zy*420.+vP.x*137.)))*smoothstep(.006,.0015,px)*.12*pt;
diffuseColor.rgb=mix(ta.rgb,pc*tb.r*1.02,pt);
// poussière de la route, dégâts
float da=min(length(vec2(vP.z-uRo.x,vP.y-uRo.z)),length(vec2(vP.z-uRo.y,vP.y-uRo.z)));float sal=uSa*(smoothstep(.72,.20,vP.y)*(.30+.7*vn(vP.zy*vec2(3.,9.)+vP.x))+.7*smoothstep(.40,.0,da-uRo.z)*smoothstep(.95,.3,vP.y)*vn(vP.zy*7.)+.10*vn(vP.zx*2.3));sal*=lam?.12:.50;
float dm=clamp(vD,0.,1.);float nz=vn(vP.zy*vec2(26.,60.)+vP.x*9.)*.6+vn(vP.zy*90.+vP.x*31.)*.4;float scr=smoothstep(1.08,1.3,nz+dm*.55)*step(.04,dm);if(scr>0.&&!lam)diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb*.35+vec3(.09),vec3(.05,.04,.035),step(.6,vn(vP.zy*140.))),scr*.75);float dead=smoothstep(.34,.4,dm);if(lam)diffuseColor.rgb*=1.-.85*dead;
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.20,.165),sal);if(ded)diffuseColor.rgb=vec3(.030,.031,.034);`)
  .replace('#include <roughnessmap_fragment>',verre?'float roughnessFactor=roughness+.25*sal;':'float roughnessFactor=mix(tb.g,roughness,pt);if(lam)roughnessFactor=min(roughnessFactor,.16);if(scr>.3)roughnessFactor=.7;roughnessFactor=mix(roughnessFactor,.88,sal);if(ded)roughnessFactor=.92;')
  .replace('#include <metalnessmap_fragment>',verre?'float metalnessFactor=0.;':'float metalnessFactor=mix(tb.b,metalness,pt)*(1.-sal*.8);if(ded)metalnessFactor=0.;')
  .replace('#include <normal_fragment_maps>',verre?'':`{vec3 q=texture2D(tN,vU).xyz*2.-1.;float d=length(q.xy);if(d>.02)normal=relief(-vViewPosition,normal,vec3(q.x,q.y,max(.2,q.z)),vU);}`)
  .replace('#include <clearcoat_normal_fragment_begin>','vec3 clearcoatNormal=normal;')
  .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n'+(verre?'':'material.clearcoat*=max(pt,lam?1.:0.)*(1.-sal*.9);if(scr>.35||ded)material.clearcoat=0.;'))
  .replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\n#ifdef USE_CLEARCOAT\nclearcoatRadiance*=1.9;\n#endif\n'+(verre?'radiance*=1.5;':'')).replace('#include <emissivemap_fragment>',verre?'':`if(lam&&!ded&&dead<.5){float l=dot(diffuseColor.rgb,vec3(.3,.5,.2)),cg=step(.5,fract(uFx.w));vec3 e=diffuseColor.rgb;float cote=vP.x>0.?uFx.z*step(0.,uFx.z):-uFx.z*step(uFx.z,0.);
 if(vC<1.5)totalEmissiveRadiance+=vec3(1.,.97,.92)*(.10+l)*uFx.x*(.55+uL.x*1.7);else if(vC<2.5)totalEmissiveRadiance+=vec3(1.,.03,.02)*(.12+e.r)*(uFx.x*(.10+uL.y*.9)+uFx.y*2.6);else totalEmissiveRadiance+=vec3(1.,.36,.02)*(.1+l)*cote*cg*3.;}`)
  .replace('#include <opaque_fragment>',verre?'{float rf=dot(reflectedLight.directSpecular+reflectedLight.indirectSpecular,vec3(.3,.5,.2));diffuseColor.a=clamp(max(diffuseColor.a,rf*1.1),0.,1.);outgoingLight=totalDiffuse+totalSpecular/max(diffuseColor.a,.05)*min(1.,diffuseColor.a*1.4);}\n#include <opaque_fragment>':'#include <opaque_fragment>')};
 m.customProgramCacheKey=()=>'auto10'+verre;return m}
// habitacle et roues : mêmes textures, matière simple et partagée par modèle
const PA={};function parta(k,q){const c=mod(k)+q;if(PA[c])return PA[c];const m=q=='v'?new T.MeshStandardMaterial({color:0x090c0e,roughness:.06,metalness:0}):new T.MeshStandardMaterial({color:0xffffff,roughness:.6,side:T.DoubleSide});if(q!='v'){unis(m,mod(k));m.onBeforeCompile=s=>{Object.assign(s.uniforms,m.U);s.vertexShader=s.vertexShader.replace('#include <common>',COMV).replace('#include <begin_vertex>',DEBV);s.fragmentShader=s.fragmentShader.replace('#include <common>',COMF).replace('#include <color_fragment>','vec4 ta=texture2D(tD,vU),tb=texture2D(tM,vU);'+(q=='r'?'float rr=length(vP.yz);float pou=.26*(.6+.4*hh(floor(vec2(atan(vP.y,vP.z)*30.,rr*90.))));diffuseColor.rgb=mix(ta.rgb,vec3(.20,.175,.145),pou*.55);':'diffuseColor.rgb=ta.rgb*1.25+.004;')).replace('#include <roughnessmap_fragment>','float roughnessFactor=tb.g;').replace('#include <metalnessmap_fragment>','float metalnessFactor=tb.b*'+(q=='r'?'(1.-pou*.6)':'.8')+';').replace('#include <normal_fragment_maps>',`{vec3 q=texture2D(tN,vU).xyz*2.-1.;if(length(q.xy)>.02)normal=relief(-vViewPosition,normal,vec3(q.x,q.y,max(.2,q.z)),vU);}`)};m.customProgramCacheKey=()=>'auto10h'+q}return PA[c]=m}
const dkM=new T.MeshStandardMaterial({color:0x0d0e10,roughness:.8,side:T.DoubleSide});
// places assises et volant
const habG={};function habitacle(k){if(habG[k])return habG[k];const c=CAT[k],u=META[mod(k)].u,w=u.w,xs=w*.42,ys=u.be*(c.f=='van'?.60:.50),za=c.f=='van'?u.co-1.25:Math.min(u.co-.98,mix(u.rf,u.rr,.30)),zd=u.co-.20,yd=u.be-.02;const zv=Math.min(zd-.40,za+.475),PO=poste(k),yv=yd-(PO.bas||0)+(PO.cb=='haut'||PO.cb=='bande'?-.045:PO.cb=='dalle'&&PO.flot?-.035:.022);return habG[k]={vol:[xs,yv,zv],rv:PO.vol[0],siege:[xs,ys+.03,za+.06]}}
let plN=0;const plT=[];function plate(){if(plT.length>=18)return plT[plN++%18];const L='ABCDEFGHJKLMNPQRSTVWXYZ',r=n=>Math.floor(Math.random()*n),x=()=>L[r(23)];const t=canvas(512,112,g=>{g.fillStyle='#f4f4f0';g.fillRect(0,0,512,112);g.fillStyle='#12399a';g.fillRect(0,0,46,112);g.fillRect(466,0,46,112);g.fillStyle='#fff';g.font='700 30px Arial';g.textAlign='center';g.fillText('F',23,96);g.font='700 26px Arial';g.fillText('95',489,96);g.strokeStyle='#f2d21c';g.lineWidth=2.4;for(let i=0;i<12;i++){const a=i/12*6.283;g.beginPath();g.arc(23+Math.cos(a)*13,34+Math.sin(a)*13,1.6,0,7);g.stroke()}g.fillStyle='#111';g.font='700 80px Overpass,Arial';g.textBaseline='middle';g.fillText(`${x()}${x()}-${100+r(899)}-${x()}${x()}`,256,63,400);g.strokeStyle='#15171a';g.lineWidth=4;g.strokeRect(2,2,508,108)});const m=new T.MeshStandardMaterial({map:t,roughness:.45});plT.push(m);return m}
const wM=new T.Matrix4(),wQ=new T.Quaternion(),wE=new T.Euler(0,0,0,'YXZ'),wP=new T.Vector3(),wS=new T.Vector3(),plG=new T.PlaneGeometry(.52,.114),boG=new T.BoxGeometry(1,1,1);
export function corps(k,color){const me=META[mod(k)],u=me.u,c=CAT[k],o=new T.Group();const m=bodyMat(k,color),v2=bodyMat(k,color,1);v2.U.uSa=m.U.uSa;m.uTr=v2.uTr={value:0};m.uPo=m.U.uPo;v2.uPo=v2.U.uPo;const b=new T.Mesh(VIDE,m);b.castShadow=b.receiveShadow=true;o.add(b);const gv=new T.Mesh(VIDE,v2);gv.renderOrder=3;const vo=new T.Mesh(VIDE,parta(k,'v'));vo.castShadow=true;o.add(vo);
 const w=new T.InstancedMesh(VIDE,parta(k,'r'),4);w.castShadow=true;w.frustumCulled=false;o.add(w);const det=new T.Group();o.add(det);const H=habitacle(k),ga=new T.Group(),hb=new T.Mesh(VIDE,parta(k,'h'));hb.receiveShadow=true;ga.add(hb);det.add(ga,gv);const fl=new T.Mesh(boG,dkM);fl.scale.set(u.w*1.5,.05,c.L*.72);fl.position.set(0,.235,(u.av+u.ar)/2);det.add(fl);
 // plaques françaises à l'emplacement prévu sur le modèle
 const P=me.pl,pm=plate(),pl=[0,1].map(i=>{const q=P[i]||[0,i?.6:.42,i?u.ar:u.av,.3,.12,0,i?u.ar:u.av],e=new T.Mesh(plG,pm),s=i?-1:1;const lg=k=='bus'?1:Math.min(1,Math.max(.62,q[3]/.52*1.25));e.scale.setScalar(lg);e.position.set(q[0],q[1],q[6]+s*.012);e.rotation.set(s*-Math.asin(Math.max(-.6,Math.min(.6,q[5]))),i?Math.PI:0,0,'YXZ');e.p0=e.position.clone();e.r0=e.rotation.clone();det.add(e);return e});
 // repères des rétroviseurs, pour les portières et la caméra
 const mi=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*(u.w+.08),u.be+.08,u.co-.30);det.add(g);return g});
 const G={u,zf:u.zf,zr:u.zr,r:u.r};const v={kc:mod(k),gr:[{visible:true},{visible:true}],ga,hb,vo,col:color,o,det,b,gv,w,m,v2,pe:null,mi,pl,G,H,sp:0,own:0,wd:[0,0,0,0],flat:[0,0,0,0],pre:-1,fx:m.U.uFx.value};const M=MO[v.kc];if(!M?.ok){charge(k).catch(()=>{});MO[v.kc]?.att.push(()=>{const p=v.pre;v.pre=-1;niveau(v,p<0?0:p)})}return v}
// trois niveaux : de près tout le détail, à mi-distance une version légère, au loin une silhouette
export function niveau(v,pres){if(v.deux)return;pres=+pres||0;if(v.pre===pres)return;v.pre=pres;const M=MO[v.kc];if(!M?.ok)return;const l=pres>=1?0:pres>0?1:2,dernier=(a,i)=>a[Math.min(i,a.length-1)]||VIDE;v.det.visible=l<2;v.G.g=M.corps[0];if(!v.own){v.b.geometry=M.corps[l];v.gv.geometry=dernier(M.verre,l)}v.vo.geometry=l==2?dernier(M.verre,2):VIDE;v.vo.visible=l==2;v.hb.geometry=dernier(M.hab,Math.min(l,1));v.w.geometry=dernier(M.roue,l)}
// ouvre une portière avant : s = 1 conducteur (à gauche), -1 passager ; a de 0 (fermée) à 1 (grande ouverte)
const ptM=[new T.MeshStandardMaterial({color:0x26282c,roughness:.8}),new T.MeshStandardMaterial({color:0x17181b,roughness:.7}),new T.MeshStandardMaterial({color:0xb9bdc1,roughness:.3,metalness:.9})];
export function porte(v,s,a){if(v.deux||v.k=='bus')return;const M=MO[v.kc];if(!M?.ok)return;v.pt=v.pt||{};let p=v.pt[s];const c=s>0?'x':'y',ou=a>.002;v.m.uPo.value[c]=v.v2.uPo.value[c]=ou?1:0;const po=META[v.kc].po,u=v.G.u;
 if(!p){if(!ou)return;const g=new T.Group(),hx=s*u.w*.93,hz=po[1];g.position.set(hx,0,hz);const Q=[bodyMat(v.k,v.col),bodyMat(v.k,v.col,1)].map((m,i)=>{m.U.uPo.value.set(0,0,s);m.U.uSa=v.m.U.uSa;m.U.uFx=v.m.U.uFx;const q=new T.Mesh(i?v.gv.geometry:v.b.geometry,m);q.position.set(-hx,0,-hz);q.castShadow=!i;if(i)q.renderOrder=3;g.add(q);return q});
  // contre-porte : panneau, accoudoir, poignée, haut-parleur
  const zb=po[0],Lp=hz-zb-.05,zc=(hz+zb)/2,li=new T.Group(),bo=(w,h,d,x,y,z,m)=>{const q=new T.Mesh(boG,m);q.scale.set(w,h,d);q.position.set(x-hx,y,z-hz);li.add(q)};const X=s*(u.w-.10);bo(.045,po[3]-po[2]-.06,Lp,X,(po[3]+po[2])/2,zc,ptM[0]);bo(.075,.05,Lp*.62,X-s*.045,po[3]-.27,zc-.05,ptM[1]);bo(.018,.024,.11,X-s*.035,po[3]-.12,zc+.16,ptM[2]);bo(.02,.15,.15,X-s*.022,po[3]-.46,zc+.25,ptM[1]);g.add(li);v.det.add(g);p=v.pt[s]={g,M:Q}}
 p.g.visible=ou;p.M[0].geometry=v.b.geometry;p.M[1].geometry=v.gv.geometry;p.g.rotation.y=-s*a*1.12}
export const jette=v=>{for(const s in v.pt||{})for(const q of v.pt[s].M)q.material.dispose();v.m.dispose();v.w.dispose();v.v2?.dispose();if(v.own){v.b.geometry.dispose();v.gv.geometry.dispose();v.own=0}};
export function roues(v,st){const u=v.G.u,x=u.xr;for(let i=0;i<4;i++){const f=i<2,s=i%2?1:-1;wE.set(v.sp,(s<0?Math.PI:0)+(f?-st*.5:0),0);wQ.setFromEuler(wE);if(s<0)wQ.setFromEuler(wE.set(-v.sp,Math.PI+(f?-st*.5:0),0));const cam=v.wd[i];if(cam){wM.makeRotationZ(s*cam*.45);wQ.premultiply(new T.Quaternion().setFromRotationMatrix(wM))}wM.compose(wP.set(s*(x-cam*.08),u.r-v.flat[i]*.055+(v.su?v.su[i]:0),(f?u.zf:u.zr)-(cam*.09)),wQ,wS.set(1,1-v.flat[i]*.09,1));v.w.setMatrixAt(i,wM)}v.w.instanceMatrix.needsUpdate=true}
// ---- choc : (px,pz) point local, (dx,dz) direction de poussée locale, v m/s
const aSoi=g=>{const n=new T.BufferGeometry();for(const a in g.attributes)n.setAttribute(a,g.attributes[a]);const k=g.attributes.position.count,no=g.attributes.normal,N=new Float32Array(k*3);for(let i=0;i<k;i++){N[i*3]=no.getX(i);N[i*3+1]=no.getY(i);N[i*3+2]=no.getZ(i)}n.setAttribute('position',new T.BufferAttribute(g.attributes.position.array.slice(),3));n.setAttribute('aP',g.attributes.position);n.setAttribute('normal',new T.BufferAttribute(N,3));n.setAttribute('aD',new T.BufferAttribute(new Float32Array(k),1));n.setIndex(g.index);n.boundingSphere=g.boundingSphere;return n};
// normales refaites seulement là où la tôle a bougé, communes aux sommets superposés
function renormale(g){const p=g.attributes.position.array,r=g.attributes.aP.array,D=g.attributes.aD.array,N=g.attributes.normal,I=g.index.array,S=new Map(),cle=i=>Math.round(r[i*3]*2000)*4e8+Math.round(r[i*3+1]*2000)*2e4+Math.round(r[i*3+2]*2000);for(let t=0;t<I.length;t+=3){const a=I[t],b=I[t+1],c=I[t+2];if(D[a]+D[b]+D[c]<.02)continue;const ux=p[b*3]-p[a*3],uy=p[b*3+1]-p[a*3+1],uz=p[b*3+2]-p[a*3+2],vx=p[c*3]-p[a*3],vy=p[c*3+1]-p[a*3+1],vz=p[c*3+2]-p[a*3+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;for(const i of[a,b,c]){const k=cle(i),q=S.get(k);if(q){q[0]+=nx;q[1]+=ny;q[2]+=nz}else S.set(k,[nx,ny,nz])}}for(let i=0;i<D.length;i++)if(D[i]>.01){const q=S.get(cle(i));if(!q)continue;const l=Math.hypot(...q)||1;N.setXYZ(i,q[0]/l,q[1]/l,q[2]/l)}N.needsUpdate=true}
export function choc(v,px,py,pz,dx,dz,sp){const c=CAT[v.k],M=MO[v.kc];const sou=1.25-.42*Math.min(1,(c.kg-1000)/1000)-(c.f=='suvc'?.1:0);const e=Math.min(1,(sp/17)**1.55)*sou,R=.42+1.05*e,dep=.62*e;
 if(M?.ok){if(!v.own){v.b.geometry=aSoi(M.corps[TEL?1:0]);v.gv.geometry=aSoi(M.verre[0]);v.own=1}
 for(const g of[v.b.geometry,v.gv.geometry]){const p=g.attributes.position,D=g.attributes.aD,a0=g.attributes.aP;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),ax=X-px,ay=(Y-py)*.75,az=Z-pz,d=Math.sqrt(ax*ax+ay*ay+az*az);if(d>R)continue;const k=(1-(d/R)**2)**1.6;const h1=rnd(Math.round(a0.getX(i)*9)*7.1+Math.round(a0.getZ(i)*9)*3.3+Math.round(a0.getY(i)*9)),pli=1+.55*Math.sin(d*17+h1*4)*Math.min(1,e*2);let m=dep*k*pli;const lim=.7*sou-Math.hypot(X-a0.getX(i),Z-a0.getZ(i));m=Math.min(m,Math.max(0,lim));const bk=(h1-.5)*dep*k*.35;p.setXYZ(i,X+dx*m+bk*.4,Y+(Y>.55?1:-.4)*dep*k*.22*Math.abs(dz)*(h1+.2)-Math.abs(dx)*dep*k*.05,Z+dz*m+bk*.3);D.setX(i,Math.min(1,D.getX(i)+k*(.18+e*1.15)))}p.needsUpdate=D.needsUpdate=true;renormale(g)}}
 // éléments qui cassent
 const out=[];if(Math.abs(dz)>.5){const s=v.pl[dz<0?0:1];if(e>.16&&s.visible){s.position.z+=dz*dep*.8;s.rotation.z+=(rnd(px*31)-.5)*e*1.4;if(e>.45){s.visible=false;out.push(['plaque',s])}}}
 for(let i=0;i<4;i++){const wx=(i%2?1:-1)*(c.l/2-.13),wz=i<2?v.G.zf:v.G.zr;if(Math.hypot(px-wx,pz-wz)<.85&&e>.3){v.wd[i]=Math.min(1,v.wd[i]+e*.8);if(e>.42)v.flat[i]=1}}
 return{e,av:pz>c.L*.2,out,verre:e>.2&&(py>.7||e>.4)}}
export function neuf(v){if(v.own){v.b.geometry.dispose();v.gv.geometry.dispose();v.own=0}const p=v.pre;v.pre=-1;niveau(v,p<0?0:p);v.wd=[0,0,0,0];v.flat=[0,0,0,0];for(const q of v.pl){q.visible=true;q.position.copy(q.p0);q.rotation.copy(q.r0)}}
// accélération calée pour retrouver le 0 à 100 et la vitesse maxi constructeur
const AC={};export function accel(k,v){const c=CAT[k];let a=AC[k];if(!a){const P=c.ch*735.5*.86,m=c.kg+90,vm=c.v/3.6;const t100=(q)=>{let v=0,t=0;while(v<27.78&&t<60){const f=Math.min(9.4*q[0],P*q[0]/(m*Math.max(v,1)));v+=(f*(1-Math.min(1,v/vm)**40)-.12-q[1]*v*v)*.02;t+=.02}return t};const cd=.00011;let lo=.3,hi=3;if(!c.s)lo=hi=1;else for(let i=0;i<24;i++){const q=(lo+hi)/2;t100([q,cd])>c.s?lo=q:hi=q}a=AC[k]={P,m,vm,q:(lo+hi)/2,cd}}return Math.min(9.4*a.q,a.P*a.q/(a.m*Math.max(v,1)))*Math.max(0,1-Math.min(1,v/a.vm)**40)-.12-a.cd*v*v}
