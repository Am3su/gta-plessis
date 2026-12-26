// Personnages réalistes : maillages MakeHuman (CC0) habillés, squelette à 19 os, démarche calculée
import * as T from 'three';
const M=new Map(),HO=['karim','paul','rene','minh','yao','lucas','jo'],FE=['lea','awa','lin','odette','sarah'];
export const RUE=[...HO,...FE],JOUEUR=['stef','stef1','stef2','stef3'];
let petit=0,vide=null;export const reglage=t=>{petit=t};
const D=Math.PI/180;
export function charge(n){if(M.has(n))return M.get(n);const m={n,ok:0};M.set(n,m);m.p=Promise.all([fetch(`gens/${n}.bin`).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()}),new T.TextureLoader().loadAsync(`gens/${n}.webp`)]).then(([b,t])=>{
 const hl=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,hl)));let o=4+hl;const tk=(C,k)=>{const a=new C(b,o,k);o+=Math.ceil(a.byteLength/4)*4;return a};
 const q=tk(Uint16Array,H.m*3),u=tk(Uint16Array,H.m*2),nr=tk(Int8Array,H.m*3),si=tk(Uint8Array,H.m*4),sw=tk(Uint8Array,H.m*4);const p=new Float32Array(H.m*3);for(let i=0;i<p.length;i++)p[i]=q[i]/65535*H.R+H.lo[i%3];
 const at={position:new T.BufferAttribute(p,3),uv:new T.BufferAttribute(u,2,true),normal:new T.BufferAttribute(nr,3,true),skinIndex:new T.BufferAttribute(si,4),skinWeight:new T.BufferAttribute(sw,4,true)};
 m.geo=H.ix.map(([a,c])=>{const g=new T.BufferGeometry();for(const k in at)g.setAttribute(k,at[k]);const ix=new Uint16Array(a+c);ix.set(tk(Uint16Array,a));ix.set(tk(Uint16Array,c),a);g.setIndex(new T.BufferAttribute(ix,1));g.addGroup(0,a,0);g.addGroup(a,c,1);g.boundingSphere=new T.Sphere(new T.Vector3(0,.9,0),1.35);return g});// 0 = loin, 1 = près
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=petit?2:6;m.map=t;m.H=H;m.mat=mats(m);
 const h=n=>H.head[H.bones.indexOf(n)];m.dir={};for(const s of['L','R']){const d=(a,b)=>new T.Vector3().fromArray(h(b+'.'+s)).sub(new T.Vector3().fromArray(h(a+'.'+s))).normalize();const up=d('upperarm01','lowerarm01'),lo=d('lowerarm01','wrist');m.dir[s]={bas:new T.Quaternion().setFromUnitVectors(up,new T.Vector3((s=='L'?1:-1)*.13,-1,-.02).normalize()),ax:new T.Vector3().crossVectors(lo,new T.Vector3(0,0,1)).normalize(),fl:Math.asin(lo.z)-Math.asin(up.z)}}
 {const a=h('upperleg01.L'),b=h('foot.L');m.ec=Math.atan2(b[0]-a[0],a[1]-b[1])}const y=(a)=>h(a+'.L')[1];m.c=y('upperleg01')-y('lowerleg01');m.j=y('lowerleg01')-y('foot');m.p0=y('foot');m.ok=1;return m});m.p.catch(e=>{console.warn('personnage',n,e);M.delete(n)});return m}
// matières : peau, tissu et cheveux dans une même image ; teintes de cheveux et de chaussures réglables
function mats(m,o={}){const f=(a,sup)=>{const x=new T.MeshStandardMaterial({map:m.map,roughness:sup?.62:.78,metalness:0,...sup});x.onBeforeCompile=s=>{s.uniforms.cHair={value:new T.Color(o.hair||'#fff')};s.uniforms.cShoe={value:new T.Color(o.shoe||'#fff')};s.uniforms.kk={value:new T.Vector2(o.hair?1:0,o.shoe?1:0)};
  s.fragmentShader='uniform vec3 cHair,cShoe;uniform vec2 kk;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 {float lu=dot(diffuseColor.rgb,vec3(.3,.59,.11));if(vMapUv.x>.75&&vMapUv.y>.5)diffuseColor.rgb=mix(diffuseColor.rgb,cHair*(lu*3.2+.12),kk.x);if(vMapUv.x>.5&&vMapUv.x<.75&&vMapUv.y<.5)diffuseColor.rgb=mix(diffuseColor.rgb,cShoe*(lu*1.5+.1),kk.y*smoothstep(.12,.4,lu));}`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 if(vMapUv.x<.5)roughnessFactor=.52;else if(vMapUv.x<.75&&vMapUv.y>.5)roughnessFactor=.93;`)};x.customProgramCacheKey=()=>'gens'+a;return x};
 return[f(0,null),f(1,{side:T.DoubleSide,alphaTest:.38})]}
const tab=(k,f)=>{f=((f%1)+1)%1;for(let i=1;i<k.length;i++)if(f<=k[i][0]){const a=k[i-1],b=k[i];let t=(f-a[0])/(b[0]-a[0]);t=t*t*(3-2*t);return a[1]+(b[1]-a[1])*t}return k[0][1]};
// angles de marche et de course relevés en analyse du mouvement (0 = pose du talon)
const HM=[[0,28],[.12,24],[.5,-11],[.62,-2],[.85,30],[1,28]],GM=[[0,3],[.13,17],[.38,4],[.5,9],[.72,61],[.96,2],[1,3]],CM=[[0,0],[.08,-7],[.42,10],[.62,-18],[.76,0],[1,0]],
 HC=[[0,33],[.1,30],[.4,-14],[.5,-8],[.78,54],[1,33]],GC=[[0,18],[.14,42],[.34,20],[.42,24],[.66,104],[.92,18],[1,18]],CC=[[0,4],[.16,18],[.38,-24],[.55,-10],[.8,4],[1,4]];
const E=new T.Euler(),q1=new T.Quaternion(),X=new T.Vector3(1,0,0);
export function human(o={}){const g=new T.Group();g.scale.setScalar(o.h||1);const h={g,ph:Math.random()*6.28,t:Math.random()*50,v:0,n:o.n||RUE[Math.random()*RUE.length|0],o,s0:Math.random()};const m=charge(h.n);h.m=m;const go=()=>{if(h.fin)return;h.B={};const H=m.H,l=H.bones.map((n,i)=>{const b=new T.Bone();const p=H.par[i];b.position.fromArray(H.head[i]);if(p>=0)b.position.sub(new T.Vector3().fromArray(H.head[p]));h.B[n]=b;return b});l.forEach((b,i)=>{if(H.par[i]>=0)l[H.par[i]].add(b)});
  const k=new T.SkinnedMesh(m.geo[petit&&!o.moi?0:1],o.hair||o.shoe?mats(m,o):m.mat);h.y0=l[0].position.y;k.add(l[0]);k.updateMatrixWorld(true);k.bind(new T.Skeleton(l),new T.Matrix4());k.boundingSphere=new T.Sphere(new T.Vector3(0,.9,0),1.5);k.castShadow=true;h.k=k;g.add(k);anim(h,0,0)};if(m.ok)go();else m.p.then(go,()=>{});return h}
export const oubli=h=>{h.fin=1;h.k?.skeleton.dispose();if(h.k&&h.k.material!=h.m.mat)h.k.material.forEach(m=>m.dispose())};
// d = distance à la caméra : maillage allégé et pose moins fréquente au loin
export function anim(h,sp,dt,jump,d=0,chute=0){if(!h.k)return;h.v+=(sp-h.v)*Math.min(1,dt*9);if(!dt)h.v=sp;const v=h.v;h.t+=dt;const run=T.MathUtils.smoothstep(v,2.4,3.6),w=Math.min(1,v/.9);h.ph+=dt*6.2832*v/((.95+.33*Math.min(v,2.4))*(1-run)+(1.15+.36*v)*run);
 const lg=h.m.geo[d>(petit?7:17)&&!h.o.moi?0:1];if(h.k.geometry!=lg)h.k.geometry=lg;if(d>45&&(h.sk=!h.sk))return;
 const B=h.B,f=h.ph/6.2832,mx=(a,b)=>a*(1-run)+b*run,R=(b,x,y=0,z=0)=>B[b].quaternion.setFromEuler(E.set(x,y,z));let bas=0;const am=Math.min(1,.55+v*.32),res=Math.sin(h.t*1.5),ec=Math.sin(h.t*.37+h.s0*9);
 for(const s of['L','R']){const c=s=='L'?1:-1,p=f+(c>0?0:.5);let H=mx(tab(HM,p)*am,tab(HC,p))*w,K=mx(tab(GM,p),tab(GC,p))*w+(1-w)*(2+2*(ec*c+1)),C=mx(tab(CM,p),tab(CC,p))*w;if(!w||w<1)H+=(1-w)*(1.5+1.5*ec*c);if(jump){H=c>0?52:-8;K=c>0?72:32;C=-20}if(chute){H=H*(1-chute)+(c>0?34:6)*chute;K=K*(1-chute)+(c>0?62:18)*chute;C=-25*chute}
  const eq=-c*(h.m.ec*(.62+.3*w)*(1-.8*chute));R('upperleg01.'+s,-H*D,-eq*.3,eq);R('lowerleg01.'+s,K*D);const pied=(H-K)*D;const F=-C*D;R('foot.'+s,F,0,-eq*.8);
  // point le plus bas : talon ou pointe
  const a=pied+0,an=h.m.c*Math.cos(H*D)+h.m.j*Math.cos(a),t=a-F;bas=Math.max(bas,an+Math.max(h.m.p0*Math.cos(t)-.17*Math.sin(t),h.m.p0*Math.cos(t)+.06*Math.sin(t)));
  const ba=mx(-Math.cos(6.2832*p+.35)*(9+9*am),-Math.cos(6.2832*p+.35)*34-6)*w,co=mx(12+8*w+7*w*Math.max(0,-Math.cos(6.2832*p+.35)),88)+(1-w)*(2+res);
  const A=h.m.dir[s];B['clavicle.'+s].quaternion.setFromEuler(E.set(0,0,-c*(.05+.012*res)));B['upperarm01.'+s].quaternion.setFromAxisAngle(X,-(ba+(jump?25:0)-chute*20)*D).multiply(q1.setFromEuler(E.set(0,0,c*(.02+.07*run+(jump?.5:0)+.75*chute)))).multiply(A.bas);B['lowerarm01.'+s].quaternion.setFromAxisAngle(A.ax,(co+(jump?25:0)+chute*25)*D-A.fl);R('wrist.'+s,0)}
 const y=Math.cos(6.2832*f)*w,roul=Math.sin(6.2832*f)*w;R('root',mx(.015*w,.09),-y*.07,roul*.03);R('spine03',mx(.02*w,.07)+.008*res,y*.05,-roul*.035);R('spine01',.012*res+(1-w)*.02,y*mx(.09,.17),-roul*.012);R('neck01',mx(0,-.06),-y*.04);R('head',mx(-.02,-.07)+(1-w)*.04*Math.sin(h.t*.31+h.s0*4),-y*.04+(1-w)*.32*Math.sin(h.t*.23+h.s0*7)*Math.sin(h.t*.11),0);
 const L0=h.m.c+h.m.j+h.m.p0,vol=run*.055*Math.max(0,Math.sin(12.566*f-1.9));B.root.position.y=h.y0+(jump||chute?0:bas-L0+vol);B.root.position.x=roul*.018*(1-run)}
