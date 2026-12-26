// Socle de la ville : données, altitude, sol, rues, trottoirs et recherche de proximité (IGN BD TOPO, LiDAR HD, BD ORTHO, OSM)
import * as T from 'three';
export const HX=1280,HY=1024,TS=256,Z0=60;
export const U={nuit:{value:0},hor:{value:new T.Color(.7,.78,.85)},zen:{value:new T.Color(.25,.45,.75)},temps:{value:0},oeil:{value:new T.Vector3()}};
export const W={M:null,tiles:[],segs:new Map(),trees:new Map(),low:new Map(),shops:[],roads:[],rpts:new Map(),lamps:[],group:new T.Group()};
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
 mesh(m){if(!this.i.length)return null;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));if(this.c.length)g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setIndex(this.i);const o=new T.Mesh(g,m);o.matrixAutoUpdate=false;return o}}
export const tileOf=(x,y)=>Math.max(0,Math.min(9,Math.floor((x+HX)/TS)))+10*Math.max(0,Math.min(7,Math.floor((y+HY)/TS)));
export const hashAdd=(m,k,v)=>{const a=m.get(k);a?a.push(v):m.set(k,[v])};
export const HK=(x,z)=>Math.floor(x/8)*4096+Math.floor(z/8);
// ajoute un maillage à sa dalle : affiché seulement en deçà de sa distance utile
export const ajoute=(k,m,d=760)=>{W.group.add(m);W.tiles[k].l.push([m,d])};

// ---------- sol : herbe, terre, enrobé et gravier dessinés, placés d'après la photo aérienne
function matSol(plan){const herbe=canvas(512,512,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let i=0;i<26000;i++){const v=70+rnd(i)*150|0;g.strokeStyle=`rgba(${v},${v},${v*.8|0},.5)`;g.lineWidth=1.3;const x=rnd(i+.3)*w,y=rnd(i+.6)*h,a=rnd(i+.9)*6.28,l=3+rnd(i+.1)*7;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}});
 const grain=canvas(512,512,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let i=0;i<30000;i++){const v=60+rnd(i)*150|0;g.fillStyle=`rgba(${v},${v},${v},.4)`;g.fillRect(rnd(i+.3)*w,rnd(i+.7)*h,2,2)}});for(const t of[herbe,grain])t.colorSpace=T.NoColorSpace;plan.colorSpace=T.NoColorSpace;plan.wrapS=plan.wrapT=T.ClampToEdgeWrapping;
 const m=new T.MeshLambertMaterial({color:0xffffff,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tS:{value:plan},tH:{value:herbe},tG:{value:grain}});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vS;').replace('#include <begin_vertex>','#include <begin_vertex>\nvS=position.xz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tS,tH,tG;varying vec2 vS;').replace('#include <color_fragment>',`
{vec3 q=texture2D(tS,vec2((vS.x+${HX}.)/${2*HX}.,(${HY}.-vS.y)/${2*HY}.)).rgb;float n1=texture2D(tG,vS*.021).r,n2=texture2D(tG,vS*.0047+.3).r,h=texture2D(tH,vS*.36).r,g=texture2D(tG,vS*.33).r,h2=texture2D(tH,vS*.071).r;
float v=smoothstep(.27,.46,q.r+(n1-.5)*.5+(h-.5)*.22);vec3 he=mix(vec3(.105,.155,.040),vec3(.215,.245,.075),clamp(n2*1.6-.3+(h2-.5)*.8,0.,1.))*(.45+h*1.15);
vec3 mi=mix(vec3(.205,.200,.190),vec3(.42,.395,.35),smoothstep(.25,.75,q.b))*(.66+g*.66)*(.86+n1*.28)*(.94+.12*texture2D(tG,vS*1.9).r);{vec2 j=abs(fract(vS*.2)-.5);}
diffuseColor.rgb=mix(mi,he,v)*(1.-.42*q.g);}`)};m.customProgramCacheKey=()=>'sol2';return m}

export async function build(M,plan,petit,etapes,step){W.M=M;const G=W.group,mt=matSol(plan);
 for(let j=0;j<8;j++)for(let i=0;i<10;i++){const g=new Geo();for(let b=0;b<=32;b++)for(let a=0;a<=32;a++){const x=-HX+i*TS+a*8,y=-HY+j*TS+b*8,h=hAt(x,-y);const dx=hAt(x+8,-y)-hAt(x-8,-y),dy=hAt(x,-y-8)-hAt(x,-y+8);const n=new T.Vector3(-dx/16,1,dy/16).normalize();g.v(x,h,-y,a/32,b/32,n.x,n.y,n.z)}
  for(let b=0;b<32;b++)for(let a=0;a<32;a++){const k=b*33+a;g.i.push(k,k+1,k+34,k,k+34,k+33)}const m=g.mesh(mt);m.receiveShadow=true;m.renderOrder=-5;W.tiles.push({i,j,cx:-HX+(i+.5)*TS,cz:HY-(j+.5)*TS,l:[]});ajoute(W.tiles.length-1,m,1400)}
 {const g=new T.Mesh(new T.RingGeometry(1200,5000,40).rotateX(-Math.PI/2),new T.MeshLambertMaterial({color:0x5d7048}));g.position.y=-3;G.add(g)}
 await step('Les rues');rues(M,G,petit);W.dedans=inBuilding;for(const[n,f]of etapes){await step(n);f(M,G)}return W}

function resample(l,d){const o=[l[0]];for(let i=0;i+1<l.length;i++){const a=l[i],b=l[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/d));for(let k=1;k<=n;k++)o.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}return o}
export {resample};
function ribbon(g,l,o0,o1,dy,us,cap=0){// l en (x,z)
 let s=0,prev=null;const n=l.length;for(let i=0;i<n;i++){const a=l[Math.max(0,i-1)],b=l[Math.min(n-1,i+1)];let dx=b[0]-a[0],dz=b[1]-a[1];const L=Math.hypot(dx,dz)||1;dx/=L;dz/=L;if(i)s+=Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]);let[x,z]=l[i];if(cap){if(i==0){x-=dx*cap;z-=dz*cap}if(i==n-1){x+=dx*cap;z+=dz*cap}}
 const rx=-dz,rz=dx;const A=[x+rx*o0,z+rz*o0],B=[x+rx*o1,z+rz*o1];const p=g.v(A[0],hAt(...A)+dy,A[1],o0/us,s/us,0,1,0);g.v(B[0],hAt(...B)+dy,B[1],o1/us,s/us,0,1,0);if(prev!==null)g.i.push(prev,prev+1,p,prev+1,p+1,p);prev=p}}
function rues(M,G,petit){
 const asp=canvas(1024,1024,(g,w,h)=>{g.fillStyle='#585a5d';g.fillRect(0,0,w,h);for(let i=0;i<9;i++){g.fillStyle=`rgba(${i%2?30:120},${i%2?30:120},${i%2?32:122},.10)`;g.fillRect(rnd(i)*w,rnd(i+.4)*h,60+rnd(i+.2)*220,120+rnd(i+.7)*300)}for(let i=0;i<70000;i++){const v=40+rnd(i)*130|0;g.fillStyle=`rgba(${v},${v},${v+3},.34)`;g.fillRect(rnd(i+.3)*w,rnd(i+.7)*h,2,2)}g.strokeStyle='rgba(28,28,30,.35)';g.lineWidth=1.6;for(let i=0;i<2;i++){g.beginPath();let x=rnd(i+3)*w,y=rnd(i+9)*h;g.moveTo(x,y);for(let k=0;k<16;k++){x+=(rnd(i*20+k)-.5)*36;y+=rnd(i*30+k)*28;g.lineTo(x,y)}g.stroke()}const e=g.createLinearGradient(0,0,w,0)});
 const pav=canvas(512,512,(g,w,h)=>{g.fillStyle='#a7a39c';g.fillRect(0,0,w,h);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const v=rnd(i*3+j*7)*14-7;g.fillStyle=`rgba(${v>0?255:0},${v>0?255:0},${v>0?255:0},${Math.abs(v)/90})`;g.fillRect(i*w/4,j*h/4,w/4,h/4)}for(let i=0;i<24000;i++){const v=90+rnd(i)*130|0;g.fillStyle=`rgba(${v},${v-3},${v-8},.32)`;g.fillRect(rnd(i+.3)*w,rnd(i+.7)*h,2,2)}g.fillStyle='rgba(60,58,54,.5)';for(let i=0;i<4;i++){g.fillRect(i*w/4,0,2.5,h);g.fillRect(0,i*h/4,w,2.5)}});
 const L=(c,m,f)=>new T.MeshLambertMaterial({color:c,map:m,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-f,polygonOffsetUnits:-f*2});
 const mats=[L(0xffffff,pav,2),L(0xffffff,asp,3),L(0xf4f3ee,null,4)],mB=new T.MeshLambertMaterial({map:pav,side:T.DoubleSide}),mK=new T.MeshLambertMaterial({color:0xc3bfb6});const gs=W.tiles.map(()=>[new Geo(),new Geo(),new Geo(),new Geo(),new Geo()]);
 M.r.forEach((r,ri)=>{const l=und(r[0]).map(p=>[p[0],-p[1]]);const foot=/Sentier|Escalier|Chemin/.test(r[1]);if(l.length<2)return;const m=l[l.length>>1];if(Math.abs(m[0])>HX-6||Math.abs(m[1])>HY-6)return;const w=(r[2]||(/empierr/.test(r[1])?3.5:4.5))+.7;const R={l,w,name:r[5],imp:r[6],one:r[4],foot,nat:r[1],bt:M.bt[ri]};W.roads.push(R);
  const q=resample(l,3);for(let i=0;i<q.length;i+=2)hashAdd(W.rpts,Math.floor(q[i][0]/32)*4096+Math.floor(q[i][1]/32),[q[i][0],q[i][1],R,i]);
  if(foot||/empierr/.test(r[1]))return;const t=gs[tileOf(m[0],-m[1])];if(!/autoroutier|Bretelle/.test(r[1]))ribbon(t[0],q,-w/2-1.8,w/2+1.8,.03,2.4,.5);ribbon(t[1],q,-w/2,w/2,.05,9,.8);
  // trottoirs relevés et bordures de granit
  const s0=[0];for(let i=1;i<l.length;i++)s0.push(s0[i-1]+Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]));const en=s=>{let i=1;while(i<l.length-1&&s0[i]<s)i++;const f=(s-s0[i-1])/((s0[i]-s0[i-1])||1),a=l[i-1],b=l[i],D=s0[i]-s0[i-1]||1;return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,(b[0]-a[0])/D,(b[1]-a[1])/D]};
  [[-1,R.bt?.[0]],[1,R.bt?.[1]]].forEach(([sd,B])=>{for(let k=0;k<(B||[]).length;k+=2){const a=B[k]/10,b=B[k+1]/10,n=Math.max(2,Math.ceil((b-a)/3));let p1=-1,p2=-1;for(let i=0;i<=n;i++){const s=a+(b-a)*i/n,[x,z,dx,dz]=en(s),rx=-dz*sd,rz=dx*sd,H=(i==0||i==n)?.05:.13;const at=o=>{const X=x+rx*(w/2+o),Z=z+rz*(w/2+o);return[X,hAt(X,Z),Z]},A=at(0),C=at(.17),D=at(1.8);const g=t[3],e=g.v(A[0],A[1]-.02,A[2],0,s/2.4,-rx,0,-rz);g.v(A[0],A[1]+H,A[2],0,s/2.4,-rx,0,-rz);g.v(A[0],A[1]+H,A[2],0,s/2.4,0,1,0);g.v(C[0],C[1]+H,C[2],.1,s/2.4,0,1,0);const h=t[4],f=h.v(C[0],C[1]+H,C[2],.07,s/2.4,0,1,0);h.v(D[0],D[1]+H,D[2],.75,s/2.4,0,1,0);h.v(D[0],D[1]+H,D[2],.75,s/2.4,rx,0,rz);h.v(D[0],D[1]-.05,D[2],.75,s/2.4,rx,0,rz);if(p1>=0){const Q=(G,a,b,c,d)=>sd<0?G.i.push(a,c,b,a,d,c):G.i.push(a,b,c,a,c,d);Q(g,p1,p1+1,e+1,e);Q(g,p1+2,p1+3,e+3,e+2);Q(h,p2,p2+1,f+1,f);Q(h,p2+2,p2+3,f+3,f+2)}p1=e;p2=f}}});
  if(r[6]<=4&&r[4]=='Double sens'&&w>5){const f=resample(l,1.5);for(let i=5;i+2<f.length-4;i+=6)ribbon(t[2],f.slice(i,i+3),-.06,.06,.06,9)}});
 // passages piétons, lignes de stop et de cédez-le-passage (OSM)
 for(const o of M.os){const x=o[1],z=-o[2];if(!/crossing|^stop|give_way/.test(o[0]))continue;const n=nearRoad(x,z,9,1);if(!n)continue;const[a,b]=n.dir,w=n.r.w,g=gs[tileOf(x,o[2])][2];if(o[0]=='crossing')for(let k=-w/2+.35;k<w/2-.2;k+=1){const cx=n.x-b*k,cz=n.z+a*k;ribbon(g,[[cx-a*1.5,cz-b*1.5],[cx+a*1.5,cz+b*1.5]],-.25,.25,.065,9)}else{const st=o[0]=='stop';for(let k=.15;k<w/2-.2;k+=st?w:.75)ribbon(g,[[n.x-b*k,n.z+a*k],[n.x-b*Math.min(w/2-.15,k+(st?w:.45)),n.z+a*Math.min(w/2-.15,k+(st?w:.45))]],-.25,.25,.065,9)}}
 gs.forEach((t,k)=>t.forEach((g,i)=>{const m=g.mesh(i<3?mats[i]:i==3?mK:mB);if(m){m.receiveShadow=true;if(i<3)m.renderOrder=-4+i;ajoute(k,m,i==2?380:i>2?300:1200)}}));
 // voie ferrée
 {const g=new Geo(),b=new Geo();for(const t of M.t){const l=resample(und(t[0]).map(p=>[p[0],-p[1]]),6).filter(p=>Math.abs(p[0])<HX&&Math.abs(p[1])<HY);if(l.length<2)continue;for(const o of t[2]>1?[-2,2]:[0])for(const s of[-.72,.72])ribbon(g,l,o+s-.05,o+s+.05,.22,9)}const m=g.mesh(new T.MeshStandardMaterial({color:0x9a9a9a,metalness:.8,roughness:.35}));if(m)G.add(m)}
 for(const w of M.w){const P=und(w[0]);if(P.length<3)continue;const f=T.ShapeUtils.triangulateShape(P.map(p=>new T.Vector2(...p)),[]);const g=new Geo();let h=1e9;for(const p of P)h=Math.min(h,hAt(p[0],-p[1]));for(const p of P)g.v(p[0],Math.max(h,hAt(p[0],-p[1]))+.09,-p[1],0,0,0,1,0);for(const t of f)g.i.push(...t);const m=g.mesh(new T.MeshStandardMaterial({color:0x3c5a5c,roughness:.08,metalness:.2,side:T.DoubleSide}));if(m)G.add(m)}
}
export function nearRoad(x,z,max=30,drive=0){let best=null,bd=max;const ci=Math.floor(x/32),cj=Math.floor(z/32),R=Math.ceil(max/32);for(let i=-R;i<=R;i++)for(let j=-R;j<=R;j++)for(const p of W.rpts.get((ci+i)*4096+cj+j)||[]){if(drive&&p[2].foot)continue;const d=Math.hypot(p[0]-x,p[1]-z);if(d<bd+4){// projection exacte
  const l=p[2].l;for(let k=0;k+1<l.length;k++){const a=l[k],b=l[k+1],dx=b[0]-a[0],dz=b[1]-a[1],q=dx*dx+dz*dz||1;const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/q)),X=a[0]+dx*t,Z=a[1]+dz*t,e=Math.hypot(X-x,Z-z);if(e<bd){bd=e;const s=Math.sqrt(q);best={r:p[2],x:X,z:Z,d:e,dir:[dx/s,dz/s]}}}}}return best}

// hauteur sous les pieds : chaussée, trottoir relevé ou terrain
export function pied(x,z){const h=hAt(x,z),n=nearRoad(x,z,9,1);if(!n)return h+.01;const e=n.d-n.r.w/2;if(e<0)return h+.05;if(e<1.8&&n.r.bt&&(n.r.bt[0].length||n.r.bt[1].length))return h+.12;return h+(e<1.8?.03:.01)}
export function roofZ(f,x,y){if(!f[0])return f[1];const c=Math.cos(f[3]),s=Math.sin(f[3]),u=x*c+y*s,v=-x*s+y*c;let d=Math.abs(v-f[5]);if(f[0]==2)d=Math.max(d,Math.abs(u-f[4])-(f[6]-f[7]));return f[1]-f[2]*d}
export const inP=(x,y,r)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
export function inBuilding(x,z){const y=-z;for(const b of W.b)if(Math.abs(b.cx-x)<60&&Math.abs(b.cy-y)<60&&inP(x,y,b.P))return b;return null}
export function segD(s,x,z){const dx=s[2]-s[0],dz=s[3]-s[1],t=Math.max(0,Math.min(1,((x-s[0])*dx+(z-s[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-s[0]-dx*t,z-s[1]-dz*t)}

export const TYPES={bakery:['Boulangerie','#b8632a'],convenience:['Épicerie','#2f7d4f'],supermarket:['Supermarché','#2f7d4f'],hairdresser:['Coiffeur','#7a3b69'],beauty:['Institut de beauté','#b5527a'],bank:['Banque','#1f4f86'],cafe:['Café','#8c2f2b'],bar:['Bar','#8c2f2b'],fast_food:['Restauration rapide','#c4482c'],restaurant:['Restaurant','#6e2b2f'],post_office:['La Poste','#d9a400'],pharmacy:['Pharmacie','#1d8a4a'],laundry:['Pressing','#2b7f9e'],cannabis:['Boutique','#54743c'],butcher:['Boucherie','#9c2323'],sports:['Magasin de sport','#24508f'],paint:['Peinture','#cf6b1f'],car:['Garage auto','#3b4650'],car_repair:['Garage auto','#3b4650'],car_parts:['Pièces auto','#3b4650'],gas:['Station-service','#24508f'],bicycle:['Vélos','#2c7770'],gift:['Cadeaux','#a4496a'],deli:['Traiteur','#7c5a2b'],tobacco:['Tabac-presse','#a3231f'],appliance:['Électroménager','#44566c'],pet_grooming:['Toilettage','#4f7d8d'],townhall:['Mairie','#24408e']};
let vx0=1e9,vz0=1e9;export function voir(x,z,portee=1){if(Math.hypot(x-vx0,z-vz0)<9)return;vx0=x;vz0=z;for(const t of W.tiles){const d=Math.hypot(Math.max(0,Math.abs(t.cx-x)-TS/2),Math.max(0,Math.abs(t.cz-z)-TS/2));for(const[m,D]of t.l)m.visible=d<D*portee}}
