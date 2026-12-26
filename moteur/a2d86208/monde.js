// Socle de la ville : données, altitude, sol, rues, trottoirs et recherche de proximité (IGN BD TOPO, LiDAR HD, BD ORTHO, OSM)
import * as T from 'three';
import {Mate,PETIT,VENT_GLSL} from './rendu.js';
import {tx,RELIEF} from './matieres.js';
export const HX=1280,HY=1024,TS=256,Z0=60;
export const U={cube:{value:null},aCube:{value:0},vent:{value:1},nuit:{value:0},hor:{value:new T.Color(.7,.78,.85)},zen:{value:new T.Color(.25,.45,.75)},temps:{value:0},oeil:{value:new T.Vector3()},sol:{value:new T.Vector3(0,1,0)},sc:{value:new T.Color(1,1,1)}};
export const W={rel:new Map(),M:null,tiles:[],segs:new Map(),trees:new Map(),low:new Map(),shops:[],roads:[],rpts:new Map(),lamps:[],group:new T.Group()};
export const col=(r,g,b)=>new T.Color().setRGB(r/255,g/255,b/255,T.SRGBColorSpace);
export const rnd=s=>{const x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x)};
export const und=a=>{const o=[];let x=0,y=0;for(let i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1];o.push([x/10,y/10])}return o};
export async function bytes(url,cb){const r=await fetch(url);if(!r.ok)throw new Error(url+' '+r.status);if(!r.body?.getReader){const b=await r.blob();cb?.(b.size);return b}const rd=r.body.getReader(),p=[];for(;;){const{done,value}=await rd.read();if(done)break;p.push(value);cb?.(value.length)}return new Blob(p)}
export async function image(url,cb){const b=await bytes(url,cb),im=new Image(),u=URL.createObjectURL(b);im.src=u;try{await im.decode()}catch(e){await new Promise((r,j)=>{if(im.complete&&im.naturalWidth)r();else{im.onload=r;im.onerror=j}})}setTimeout(()=>URL.revokeObjectURL(u),4000);return im}
export async function tex(url,o={}){const t=new T.Texture(await image(url,o.cb));t.colorSpace=T.SRGBColorSpace;t.anisotropy=o.an||8;t.needsUpdate=true;return t}

// altitude du sol, x est, z sud (repère three)
export function hAt(x,z){const T8=W.M.T;let u=(x+HX)/8,v=(-z+HY)/8;u=Math.max(0,Math.min(319.999,u));v=Math.max(0,Math.min(255.999,v));const i=u|0,j=v|0,f=u-i,g=v-j,k=j*321+i;const a=T8[k],b=T8[k+1],c=T8[k+321],d=T8[k+322];return((f>=g?a+f*(b-a)+g*(d-b):a+g*(c-a)+f*(d-c))/100)+50-Z0}

function canvas(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
export {canvas};
class Geo{constructor(){this.p=[];this.u=[];this.n=[];this.c=[];this.i=[]}
 v(x,y,z,u,v,nx,ny,nz,c){this.p.push(x,y,z);this.u.push(u,v);this.n.push(nx,ny,nz);if(c)this.c.push(c.r,c.g,c.b);return this.p.length/3-1}
 mesh(m){if(!this.i.length)return null;const g=new T.BufferGeometry();if(this.l?.length)g.setAttribute('la',new T.Float32BufferAttribute(this.l,2));g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));if(this.c.length)g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setIndex(this.i);const o=new T.Mesh(g,m);o.matrixAutoUpdate=false;return o}}
export const tileOf=(x,y)=>Math.max(0,Math.min(9,Math.floor((x+HX)/TS)))+10*Math.max(0,Math.min(7,Math.floor((y+HY)/TS)));
export const hashAdd=(m,k,v)=>{const a=m.get(k);a?a.push(v):m.set(k,[v])};
export const HK=(x,z)=>Math.floor(x/8)*4096+Math.floor(z/8);
// ajoute un maillage à sa dalle : affiché seulement en deçà de sa distance utile
export const ajoute=(k,m,d=760)=>{W.group.add(m);W.tiles[k].l.push([m,d])};

// ---------- sol : herbe, terre, enrobé et gravier photographiés, placés d'après la photo aérienne
let bruit;const tBruit=()=>bruit=bruit||(()=>{const t=canvas(256,256,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(const[n,r,a]of[[60,46,.16],[260,20,.16],[1500,8,.14],[9000,2.4,.16]])for(let i=0;i<n;i++){const v=rnd(i+r)>.5?255:0,x=rnd(i+.3+r)*w,y=rnd(i+.7+r)*h;for(const[p,q]of[[0,0],[w,0],[-w,0],[0,h],[0,-h]]){if(Math.abs(x+p-w/2)>w/2+r*1.3||Math.abs(y+q-h/2)>h/2+r*1.3)continue;const l=g.createRadialGradient(x+p,y+q,0,x+p,y+q,r*1.3);l.addColorStop(0,`rgba(${v},${v},${v},${a})`);l.addColorStop(1,`rgba(${v},${v},${v},0)`);g.fillStyle=l;g.fillRect(x+p-r*1.3,y+q-r*1.3,r*2.6,r*2.6)}}});t.colorSpace=T.NoColorSpace;return t})();
function matSol(plan,petit){plan.colorSpace=T.NoColorSpace;plan.wrapS=plan.wrapT=T.ClampToEdgeWrapping;
 const m=new Mate({color:0xffffff,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tS:{value:plan},tG:{value:tBruit()},tH:{value:tx('herbe',1,petit?4:8)},tH2:{value:tx('herbe2',1,4)},tV:{value:tx('gravier',1,4)},tB:{value:tx('bitume',1,4)}});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vS;').replace('#include <begin_vertex>','#include <begin_vertex>\nvS=position.xz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tS,tH,tH2,tG,tV,tB;varying vec2 vS;').replace('#include <color_fragment>',`
{vec3 q=texture2D(tS,vec2((vS.x+${HX}.)/${2*HX}.,(${HY}.-vS.y)/${2*HY}.)).rgb;float n1=texture2D(tG,vS*.031).r,n2=texture2D(tG,vS*.0057+.3).r,n3=texture2D(tG,vS*.23).r;
vec3 h1=texture2D(tH,vS*.42).rgb,h2=texture2D(tH,vS.yx*.093+.37).rgb,h3=texture2D(tH2,vS*.31).rgb;float v=smoothstep(.27,.46,max(q.r,smoothstep(.40,.66,q.b)*.50)+(n1-.5)*.5+(n3-.5)*.34);
vec3 he=mix(h1*1.5,h1*h2*17.,.45);he=mix(he,h3*2.1,smoothstep(.50,.74,n2*.62+n3*.38+(1.-q.r)*.12)*.72);he*=.78+.5*n2;
vec3 gr=texture2D(tV,vS*.55).rgb,bi=texture2D(tB,vS*.31).rgb;vec3 mi=mix(bi*1.30,gr*.62,smoothstep(.35,.8,q.b+(n1-.5)*.2))*(.80+.40*n1);
he=mix(vec3(dot(he,vec3(.3,.6,.1))),he,.90)*vec3(.60,.74,.52);diffuseColor.rgb=mix(mi,he,v)*(1.-.42*q.g);}`)};m.customProgramCacheKey=()=>'sol5';return m}

// emprises des bâtiments, rangées par case pour toutes les vérifications de voisinage
export function emprises(M){W.em=[];W.eg=new Map();M.b.forEach((b,bi)=>{const P0=und(b[0]);if(P0.length<3)return;let ar=0,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,cx=0,cy=0;P0.forEach((p,i)=>{const q=P0[(i+1)%P0.length];ar+=p[0]*q[1]-q[0]*p[1];cx+=p[0];cy+=p[1];x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});cx/=P0.length;cy/=P0.length;const f=b[2],eave=f[0]?f[1]-f[2]*f[7]:f[1];if(eave<1.2||Math.abs(cx)>HX||Math.abs(cy)>HY)return;const e={bi,P:ar>0?P0:[...P0].reverse(),area:Math.abs(ar/2),cx,cy,base:b[1]/10-Z0,top:f[1],eave:Math.max(eave,1.9),f};W.em[bi]=e;for(let i=Math.floor(x0/16);i<=Math.floor(x1/16);i++)for(let j=Math.floor(y0/16);j<=Math.floor(y1/16);j++)hashAdd(W.eg,i*4096+j,e)})}
// bâtiment sous un point (x, z), autre que « sauf »
export function dansBati(x,z,sauf=-1){for(const e of W.eg.get(Math.floor(x/16)*4096+Math.floor(-z/16))||[])if(e.bi!=sauf&&inP(x,-z,e.P))return e;return null}
// mur le plus proche à moins de R mètres : [distance, normale x, normale z, hauteur du haut du mur]
export function mur(x,z,R=6,bas=-1e9){let b=null,bd=R;const n=Math.ceil(R/8);for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)for(const s of W.segs.get(HK(x+i*8,z+j*8))||[]){if(s[6]<bas)continue;const d=segD(s,x,z);if(d<bd){bd=d;b=s}}return b?[bd,b[4],b[5],b[6]]:null}
// vrai si un disque de rayon r est libre : ni mur, ni clôture, ni haie, ni tronc, ni poteau
export function libre(x,z,r,o={}){if(dansBati(x,z))return false;if(mur(x,z,r))return false;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const k=HK(x+i*8,z+j*8);if(!o.cloture&&W.fence)for(const f of W.fence.get(k)||[])if(segD(f,x,z)<r+.08)return false;for(const t of W.trees.get(k)||[])if(Math.hypot(t[0]-x,t[1]-z)<r+t[2])return false;if(!o.haie)for(const b of W.low.get(k)||[])if(Math.hypot(Math.max(0,Math.abs(x-b[0])-b[2]),Math.max(0,Math.abs(z-b[1])-b[3]))<r)return false}if(!o.boutique)for(const s of W.shops)if(Math.abs(s.x-x)<6&&Math.abs(s.z-z)<6){const a=(x-s.x)*s.nx+(z-s.z)*s.nz,l=Math.abs((x-s.x)*s.nz-(z-s.z)*s.nx);if(a>-1.6&&a<1.4+r&&l<1.3+r)return false}return true}

export async function build(M,plan,petit,etapes,step){W.M=M;emprises(M);const G=W.group,mt=matSol(plan,petit);
 for(let j=0;j<8;j++)for(let i=0;i<10;i++){const g=new Geo();for(let b=0;b<=32;b++)for(let a=0;a<=32;a++){const x=-HX+i*TS+a*8,y=-HY+j*TS+b*8,h=hAt(x,-y);const dx=hAt(x+8,-y)-hAt(x-8,-y),dy=hAt(x,-y-8)-hAt(x,-y+8);const n=new T.Vector3(-dx/16,1,dy/16).normalize();g.v(x,h,-y,a/32,b/32,n.x,n.y,n.z)}
  for(let b=0;b<32;b++)for(let a=0;a<32;a++){const k=b*33+a;g.i.push(k,k+1,k+34,k,k+34,k+33)}const m=g.mesh(mt);m.receiveShadow=true;m.renderOrder=-5;W.tiles.push({i,j,cx:-HX+(i+.5)*TS,cz:HY-(j+.5)*TS,l:[]});ajoute(W.tiles.length-1,m,1400)}
 {const g=new T.Mesh(new T.RingGeometry(1200,5000,40).rotateX(-Math.PI/2),new Mate({color:0x4c5c38}));g.position.y=-3;G.add(g)}
 await step('Les rues');rues(M,G,petit,mt);W.dedans=inBuilding;for(const[n,f]of etapes){await step(n);f(M,G)}return W}

function resample(l,d){const o=[l[0]];for(let i=0;i+1<l.length;i++){const a=l[i],b=l[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/d));for(let k=1;k<=n;k++)o.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}return o}
export {resample};
function ribbon(g,l,o0,o1,dy,us,cap=0,la=0){// l en (x,z)
 let s=0,prev=null;const n=l.length;for(let i=0;i<n;i++){const a=l[Math.max(0,i-1)],b=l[Math.min(n-1,i+1)];let dx=b[0]-a[0],dz=b[1]-a[1];const L=Math.hypot(dx,dz)||1;dx/=L;dz/=L;if(i)s+=Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]);let[x,z]=l[i];if(cap){if(i==0){x-=dx*cap;z-=dz*cap}if(i==n-1){x+=dx*cap;z+=dz*cap}}
 const rx=-dz,rz=dx;const A=[x+rx*o0,z+rz*o0],B=[x+rx*o1,z+rz*o1];const p=g.v(A[0],hAt(...A)+dy,A[1],o0/us,s/us,0,1,0);g.v(B[0],hAt(...B)+dy,B[1],o1/us,s/us,0,1,0);if(la)(g.l=g.l||[]).push(0,la,1,la);if(prev!==null)g.i.push(prev,prev+1,p,prev+1,p+1,p);prev=p}}
function rues(M,G,petit,mt){const blanc3=new T.Color(1,1,1);
 const fins=[];
 const an=petit?6:12,rel=n=>petit?{}:{normalMap:tx(n,0,8),normalScale:new T.Vector2(.9,.9)};
 // chaussée : enrobé photographié, bandes de roulement, bords encrassés, reprises
 const sols=(o,kind)=>{const m=new Mate(o);m.onBeforeCompile=s=>{s.uniforms.tG={value:tBruit()};s.uniforms.uH=U.hor;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vS;'+(kind==1?'attribute vec2 la;varying vec2 vL;':'')).replace('#include <begin_vertex>','#include <begin_vertex>\nvS=position.xz;'+(kind==1?'vL=la;':''));s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tG;uniform vec3 uH;varying vec2 vS;'+(kind==1?'varying vec2 vL;':'')).replace('#include <color_fragment>',`
#ifdef USE_COLOR
diffuseColor.rgb*=vColor*1.12;
#endif
{float n1=texture2D(tG,vS*.043).r,n2=texture2D(tG,vS*.0091+.4).r,n3=texture2D(tG,vS*.31).r;`+(kind==1?`float x=(vL.x-.5)*vL.y,b=vL.y*.5-abs(x),e=abs(abs(x)-.24*vL.y);vec3 c=diffuseColor.rgb*1.12;c*=.80+.42*n2;c*=1.-.13*exp(-pow((e-.74)/.27,2.))*step(3.5,vL.y);c*=1.-.09*exp(-pow(e/.22,2.));float p=smoothstep(.565,.575,n2*.55+n1*.45);c*=1.-.17*p;c=mix(c*.60+vec3(.012,.011,.009),c,smoothstep(.0,.55,b+(n3-.5)*.34));diffuseColor.rgb=c;`:kind==2?`diffuseColor.a*=smoothstep(.27,.47,n3*.6+n1*.55);diffuseColor.rgb*=.80+.22*n1;`:`diffuseColor.rgb*=(.78+.44*n1)*(.86+.28*n2);`)+`}`).replace('#include <opaque_fragment>',(kind==2?'':`{vec3 vv=normalize(vViewPosition);outgoingLight+=uH*.30*pow(1.-clamp(dot(vv,normalize(vNormal)),0.,1.),6.);}`)+`\n#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'chau'+kind;return m};
 const pol=f=>({depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-f,polygonOffsetUnits:-f*2});const tb=tx('bitume',1,an);
 const mats=[sols({color:0xd8d4cc,map:tb,...pol(2)},0),sols({map:tb,...rel('bitume_n'),...pol(3)},1),sols({color:0xf1f0ea,transparent:true,...pol(4)},2)],mB=sols({vertexColors:true,color:0xe6e1d8,map:tx('dalle',1,an),...rel('dalle_n'),side:T.DoubleSide},0),mE=sols({vertexColors:true,color:0xffffff,map:tb,...rel('bitume_n'),side:T.DoubleSide},3),mK=sols({color:0xf2efe8,map:tx('granit',1,4)},0);const gs=W.tiles.map(()=>[new Geo(),new Geo(),new Geo(),new Geo(),new Geo(),new Geo(),new Geo()]);
 M.r.forEach((r,ri)=>{const l=und(r[0]).map(p=>[p[0],-p[1]]);const foot=/Sentier|Escalier|Chemin/.test(r[1]);if(l.length<2)return;const m=l[l.length>>1];if(Math.abs(m[0])>HX-6||Math.abs(m[1])>HY-6)return;const w=(r[2]||(/empierr/.test(r[1])?3.5:4.5))+.7;const R={l,w,name:r[5],imp:r[6],one:r[4],foot,nat:r[1],bt:M.bt[ri]};W.roads.push(R);
  const q=resample(l,3);for(let i=0;i<q.length;i+=2)hashAdd(W.rpts,Math.floor(q[i][0]/32)*4096+Math.floor(q[i][1]/32),[q[i][0],q[i][1],R,i]);
  if(foot||/empierr/.test(r[1]))return;const t=gs[tileOf(m[0],-m[1])];if(!/autoroutier|Bretelle/.test(r[1]))ribbon(t[0],q,-w/2-1.8,w/2+1.8,.03,3,.5);ribbon(t[1],q,-w/2,w/2,.05,3,.8,w);const slab=m[0]>40&&m[0]<175&&m[1]>120&&m[1]<232,KC=slab?[blanc3,blanc3]:[0,1].map(k=>M.tc?new T.Color().setHex(M.tc[ri*2+k],T.SRGBColorSpace):blanc3);
  // trottoirs relevés et bordures de granit
  const s0=[0];for(let i=1;i<l.length;i++)s0.push(s0[i-1]+Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]));const en=s=>{let i=1;while(i<l.length-1&&s0[i]<s)i++;const f=(s-s0[i-1])/((s0[i]-s0[i-1])||1),a=l[i-1],b=l[i],D=s0[i]-s0[i-1]||1;return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,(b[0]-a[0])/D,(b[1]-a[1])/D]};
  [[-1,R.bt?.[0]],[1,R.bt?.[1]]].forEach(([sd,B])=>{for(let k=0;k<(B||[]).length;k+=2){const a=B[k]/10,b=B[k+1]/10,n=Math.max(2,Math.ceil((b-a)/3));let p1=-1,p2=-1;for(let i=0;i<=n;i++){const s=a+(b-a)*i/n,[x,z,dx,dz]=en(s),rx=-dz*sd,rz=dx*sd,H=(i==0||i==n)?.05:.13;const at=o=>{const X=x+rx*(w/2+o),Z=z+rz*(w/2+o);return[X,hAt(X,Z),Z]},A=at(0),C=at(.17),D=at(1.8);const g=t[3],e=g.v(A[0],A[1]-.02,A[2],-.16,s/2.4,-rx,0,-rz);g.v(A[0],A[1]+H,A[2],0,s/2.4,-rx,0,-rz);g.v(A[0],A[1]+H,A[2],0,s/2.4,0,1,0);g.v(C[0],C[1]+H,C[2],.1,s/2.4,0,1,0);const kc=KC[sd<0?0:1],h=t[slab?4:5],f=h.v(C[0],C[1]+H,C[2],.07,s/2.4,0,1,0,kc);h.v(D[0],D[1]+H,D[2],.75,s/2.4,0,1,0,kc);h.v(D[0],D[1]+H,D[2],.75,s/2.4,rx,0,rz,kc);h.v(D[0],D[1]-.05,D[2],.83,s/2.4,rx,0,rz,kc);if(p1>=0){const Q=(G,a,b,c,d)=>sd<0?G.i.push(a,c,b,a,d,c):G.i.push(a,b,c,a,c,d);Q(g,p1,p1+1,e+1,e);Q(g,p1+2,p1+3,e+3,e+2);Q(h,p2,p2+1,f+1,f);Q(h,p2+2,p2+3,f+3,f+2)}p1=e;p2=f}fins.push([t,R,sd,a,b,en,slab,KC[sd<0?0:1]])}});
  if(r[6]<=4&&r[4]=='Double sens'&&w>5){const f=resample(l,1.5);for(let i=5;i+2<f.length-4;i+=6)ribbon(t[2],f.slice(i,i+3),-.06,.06,.06,9)}});
 // derrière le trottoir : l'enrobé file jusqu'au pied du mur ; sans mur, le terrain remonte en pente douce
 const autre=(x,z,R)=>{const n=nearRoad(x,z,9,1);return n&&n.r!=R&&n.d<n.r.w/2+.4};
 for(const[t,R,sd,a,b,en,slab,kc]of fins){const n=Math.max(2,Math.ceil((b-a)/1.5)),L=[];for(let i=0;i<=n;i++){const s=a+(b-a)*i/n,[x,z,dx,dz]=en(s),rx=-dz*sd,rz=dx*sd,o0=R.w/2+1.8;let e=0,mu=0;for(let o=.25;o<=4.2;o+=.25){const X=x+rx*(o0+o),Z=z+rz*(o0+o);if(autre(X,Z,R))break;if(dansBati(X,Z)){mu=1;e=o+.15;break}}
   L.push({s,x,z,rx,rz,o0,e,mu,H:i==0||i==n?.05:.13})}
  // un mur isolé ne crée pas de languette : il faut deux points voisins
  L.forEach((q,i)=>{q.k=q.mu&&((L[i-1]?.mu)||(L[i+1]?.mu))?1:0});
  const g=t[slab?4:5],h=t[6],Q=(G,a,b,c,d)=>sd<0?G.i.push(a,c,b,a,d,c):G.i.push(a,b,c,a,c,d);let p=null;
  for(const q of L){const A=o=>{const X=q.x+q.rx*(q.o0+o),Z=q.z+q.rz*(q.o0+o);return[X,hAt(X,Z),Z]};const e=q.k?q.e:.02,D0=A(0),E1=A(e),F=A(e+1.1);const c={};c.a=g.v(D0[0],D0[1]+q.H-.001,D0[2],.75,q.s/2.4,0,1,0,kc);c.b=g.v(E1[0],E1[1]+q.H-.001,E1[2],.75+e/2.4,q.s/2.4,0,1,0,kc);c.c=h.v(E1[0],E1[1]+q.H-.004,E1[2],0,0,q.rx*.1,.99,q.rz*.1);c.d=h.v(F[0],F[1]-.02,F[2],0,0,q.rx*.1,.99,q.rz*.1);if(p){if(q.k||p.k)Q(g,p.a,p.b,c.b,c.a);Q(h,p.c,p.d,c.d,c.c)}c.k=q.k;p=c;
   for(let o=0;o<=e+1;o+=.5){const P2=A(o);const key=Math.floor(P2[0])*4096+Math.floor(P2[2]);W.rel.set(key,Math.max(W.rel.get(key)||0,o<=e+.01?q.H-.01:(q.H)*(1-(o-e)/1.1)))}}}
 // passages piétons, lignes de stop et de cédez-le-passage (OSM)
 for(const o of M.os){const x=o[1],z=-o[2];if(!/crossing|^stop|give_way/.test(o[0]))continue;const n=nearRoad(x,z,9,1);if(!n)continue;const[a,b]=n.dir,w=n.r.w,g=gs[tileOf(x,o[2])][2];if(o[0]=='crossing')for(let k=-w/2+.35;k<w/2-.2;k+=1){const cx=n.x-b*k,cz=n.z+a*k;ribbon(g,[[cx-a*1.5,cz-b*1.5],[cx+a*1.5,cz+b*1.5]],-.25,.25,.065,9)}else{const st=o[0]=='stop';for(let k=.15;k<w/2-.2;k+=st?w:.75)ribbon(g,[[n.x-b*k,n.z+a*k],[n.x-b*Math.min(w/2-.15,k+(st?w:.45)),n.z+a*Math.min(w/2-.15,k+(st?w:.45))]],-.25,.25,.065,9)}}
 gs.forEach((t,k)=>t.forEach((g,i)=>{const m=g.mesh(i<3?mats[i]:i==3?mK:i==4?mB:i==5?mE:mt);if(m){m.receiveShadow=true;if(i<3)m.renderOrder=-4+i;ajoute(k,m,i==2?380:i>2?300:1200)}}));
 // voie ferrée
 {const g=new Geo(),b=new Geo();for(const t of M.t){const l=resample(und(t[0]).map(p=>[p[0],-p[1]]),6).filter(p=>Math.abs(p[0])<HX&&Math.abs(p[1])<HY);if(l.length<2)continue;for(const o of t[2]>1?[-2,2]:[0])for(const s of[-.72,.72])ribbon(g,l,o+s-.05,o+s+.05,.22,9)}const m=g.mesh(new T.MeshStandardMaterial({color:0x9a9a9a,metalness:.8,roughness:.35}));if(m)G.add(m)}
 for(const w of M.w){const P=und(w[0]);if(P.length<3)continue;const f=T.ShapeUtils.triangulateShape(P.map(p=>new T.Vector2(...p)),[]);const g=new Geo();let h=1e9;for(const p of P)h=Math.min(h,hAt(p[0],-p[1]));for(const p of P)g.v(p[0],Math.max(h,hAt(p[0],-p[1]))+.09,-p[1],0,0,0,1,0);for(const t of f)g.i.push(...t);const m=g.mesh(new T.MeshStandardMaterial({color:0x3c5a5c,roughness:.08,metalness:.2,side:T.DoubleSide}));if(m)G.add(m)}
}
const nearestOn=(l,x,z)=>{let b=1e9;for(let k=0;k+1<l.length;k++)b=Math.min(b,segD([l[k][0],l[k][1],l[k+1][0],l[k+1][1]],x,z));return b};
export function nearRoad(x,z,max=30,drive=0){let best=null,bd=max;const ci=Math.floor(x/32),cj=Math.floor(z/32),R=Math.ceil(max/32);for(let i=-R;i<=R;i++)for(let j=-R;j<=R;j++)for(const p of W.rpts.get((ci+i)*4096+cj+j)||[]){if(drive&&p[2].foot)continue;const d=Math.hypot(p[0]-x,p[1]-z);if(d<bd+4){// projection exacte
  const l=p[2].l;for(let k=0;k+1<l.length;k++){const a=l[k],b=l[k+1],dx=b[0]-a[0],dz=b[1]-a[1],q=dx*dx+dz*dz||1;const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/q)),X=a[0]+dx*t,Z=a[1]+dz*t,e=Math.hypot(X-x,Z-z);if(e<bd){bd=e;const s=Math.sqrt(q);best={r:p[2],x:X,z:Z,d:e,dir:[dx/s,dz/s]}}}}}return best}

// hauteur sous les pieds : chaussée, trottoir relevé ou terrain
export function pied(x,z){const h=hAt(x,z),n=nearRoad(x,z,9,1);if(!n)return h+.01;const e=n.d-n.r.w/2;if(e<0)return h+.05;if(e<1.8&&n.r.bt&&(n.r.bt[0].length||n.r.bt[1].length))return h+.12;const l=W.rel.get(Math.floor(x)*4096+Math.floor(z));return h+(l!==undefined?Math.max(.01,l):e<1.8?.03:.01)}
export function roofZ(f,x,y){if(!f[0])return f[1];const c=Math.cos(f[3]),s=Math.sin(f[3]),u=x*c+y*s,v=-x*s+y*c;let d=Math.abs(v-f[5]);if(f[0]==2)d=Math.max(d,Math.abs(u-f[4])-(f[6]-f[7]));return f[1]-f[2]*d}
export const inP=(x,y,r)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
export const inBuilding=(x,z)=>dansBati(x,z);
export function segD(s,x,z){const dx=s[2]-s[0],dz=s[3]-s[1],t=Math.max(0,Math.min(1,((x-s[0])*dx+(z-s[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-s[0]-dx*t,z-s[1]-dz*t)}

export const TYPES={bakery:['Boulangerie','#b8632a'],convenience:['Épicerie','#2f7d4f'],supermarket:['Supermarché','#2f7d4f'],hairdresser:['Coiffeur','#7a3b69'],beauty:['Institut de beauté','#b5527a'],bank:['Banque','#1f4f86'],cafe:['Café','#8c2f2b'],bar:['Bar','#8c2f2b'],fast_food:['Restauration rapide','#c4482c'],restaurant:['Restaurant','#6e2b2f'],post_office:['La Poste','#d9a400'],pharmacy:['Pharmacie','#1d8a4a'],laundry:['Pressing','#2b7f9e'],cannabis:['Boutique','#54743c'],butcher:['Boucherie','#9c2323'],sports:['Magasin de sport','#24508f'],paint:['Peinture','#cf6b1f'],car:['Garage auto','#3b4650'],car_repair:['Garage auto','#3b4650'],car_parts:['Pièces auto','#3b4650'],gas:['Station-service','#24508f'],bicycle:['Vélos','#2c7770'],gift:['Cadeaux','#a4496a'],deli:['Traiteur','#7c5a2b'],tobacco:['Tabac-presse','#a3231f'],appliance:['Électroménager','#44566c'],pet_grooming:['Toilettage','#4f7d8d'],townhall:['Mairie','#24408e']};
let vx0=1e9,vz0=1e9;export function voir(x,z,portee=1){if(Math.hypot(x-vx0,z-vz0)<9)return;vx0=x;vz0=z;for(const t of W.tiles){const d=Math.hypot(Math.max(0,Math.abs(t.cx-x)-TS/2),Math.max(0,Math.abs(t.cz-z)-TS/2));for(const[m,D]of t.l)m.visible=d<D*portee}}
