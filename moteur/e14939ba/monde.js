// Socle de la ville : données, altitude, sol, rues, trottoirs et recherche de proximité (IGN BD TOPO, LiDAR HD, BD ORTHO, OSM)
import * as T from 'three';
import {matSol,matRue} from './sols.js';
import {sansTrottoir} from './place.js';
import {corrige,jaune,passageJaune,deuxPans,LONGS,FILMEES} from './filme.js';
import {Mate,PETIT,VENT_GLSL} from './rendu.js';
import {tx,RELIEF} from './matieres.js';
export const HX=1280,HY=1024,TS=256,Z0=60;
export const U={so:{value:new T.Vector3()},cube:{value:null},aCube:{value:0},vent:{value:1},nuit:{value:0},hor:{value:new T.Color(.7,.78,.85)},zen:{value:new T.Color(.25,.45,.75)},temps:{value:0},oeil:{value:new T.Vector3()},sol:{value:new T.Vector3(0,1,0)},sc:{value:new T.Color(1,1,1)}};
export const W={rel:new Map(),M:null,tiles:[],segs:new Map(),trees:new Map(),low:new Map(),shops:[],roads:[],rpts:new Map(),lamps:[],group:new T.Group()};
export const col=(r,g,b)=>new T.Color().setRGB(r/255,g/255,b/255,T.SRGBColorSpace);
export const rnd=s=>{const x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x)};
export const und=a=>{const o=[];let x=0,y=0;for(let i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1];o.push([x/10,y/10])}return o};
export async function bytes(url,cb){const r=await fetch(url);if(!r.ok)throw new Error(url+' '+r.status);if(!r.body?.getReader){const b=await r.blob();cb?.(b.size);return b}const rd=r.body.getReader(),p=[];for(;;){const{done,value}=await rd.read();if(done)break;p.push(value);cb?.(value.length)}return new Blob(p)}
export async function image(url,cb){const b=await bytes(url,cb),im=new Image(),u=URL.createObjectURL(b);im.nom=url;im.src=u;try{await im.decode()}catch(e){await new Promise((r,j)=>{if(im.complete&&im.naturalWidth)r();else{im.onload=r;im.onerror=j}})}setTimeout(()=>URL.revokeObjectURL(u),4000);return im}
export async function tex(url,o={}){const t=new T.Texture(await image(url,o.cb));t.colorSpace=T.SRGBColorSpace;t.anisotropy=o.an||8;t.needsUpdate=true;return t}

// altitude du sol, x est, z sud (repère three)
export function hAt(x,z){const T8=W.M.T;let u=(x+HX)/8,v=(-z+HY)/8;u=Math.max(0,Math.min(319.999,u));v=Math.max(0,Math.min(255.999,v));const i=u|0,j=v|0,f=u-i,g=v-j,k=j*321+i;const a=T8[k],b=T8[k+1],c=T8[k+321],d=T8[k+322];return((f>=g?a+f*(b-a)+g*(d-b):a+g*(c-a)+f*(d-c))/100)+50-Z0}

function canvas(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
export {canvas};
// tableau qui grandit, déjà au format de la carte graphique : quatre fois moins de mémoire qu'un tableau ordinaire pendant la construction
export class Tab{constructor(C){this.a=new C(48);this.length=0}
 push(){const m=arguments.length,l=this.length;if(l+m>this.a.length)this.place(m);const a=this.a;for(let i=0;i<m;i++)a[l+i]=arguments[i];return this.length=l+m}
 place(m){const b=new this.a.constructor(Math.max(this.a.length*1.6|0,this.length+m));b.set(this.a);this.a=b}
 get v(){return this.a.subarray(0,this.length)} map(f){return Array.from(this.v,f)} [Symbol.iterator](){return this.v[Symbol.iterator]()}
 attr(n,norm=false){return new T.BufferAttribute(this.a.slice(0,this.length),n,norm)}
 index(nb){return new T.BufferAttribute(nb<65536?Uint16Array.from(this.v):this.a.slice(0,this.length),1)}}
// une fois copiés dans la carte graphique, les sommets et les images n'ont plus à rester une seconde fois en mémoire
const parti=function(){this.array=null};
export const allege=g=>{if(!g.boundingSphere)g.computeBoundingSphere();for(const k in g.attributes)g.attributes[k].onUpload(parti);g.index?.onUpload(parti);return g};
export const libere=t=>{t.onUpdate=()=>{const i=t.source.data;if(i?.data){i.data=null;t.onUpdate=null}};return t};
class Geo{constructor(){this.p=new Tab(Float32Array);this.u=new Tab(Float32Array);this.n=new Tab(Float32Array);this.c=new Tab(Float32Array);this.i=new Tab(Uint32Array)}
 v(x,y,z,u,v,nx,ny,nz,c){this.p.push(x,y,z);this.u.push(u,v);this.n.push(nx,ny,nz);if(c)this.c.push(c.r,c.g,c.b);return this.p.length/3-1}
 mesh(m){if(!this.i.length)return null;const g=new T.BufferGeometry();if(this.l?.length)g.setAttribute('la',new T.Float32BufferAttribute(this.l,2));g.setAttribute('position',this.p.attr(3));g.setAttribute('uv',this.u.attr(2));g.setAttribute('normal',this.n.attr(3));if(this.c.length)g.setAttribute('color',this.c.attr(3));g.setIndex(this.i.index(this.p.length/3));this.p=this.u=this.n=this.c=null;const o=new T.Mesh(g,m);o.matrixAutoUpdate=false;return o}}
export const tileOf=(x,y)=>Math.max(0,Math.min(9,Math.floor((x+HX)/TS)))+10*Math.max(0,Math.min(7,Math.floor((y+HY)/TS)));
export const hashAdd=(m,k,v)=>{const a=m.get(k);a?a.push(v):m.set(k,[v])};
export const HK=(x,z)=>Math.floor(x/8)*4096+Math.floor(z/8);
// ajoute un maillage à sa dalle : affiché seulement en deçà de sa distance utile
export const ajoute=(k,m,d=760)=>{W.group.add(m);W.tiles[k].l.push([m,d])};
// la chaussée épouse le terrain au millimètre : chaque triangle est recoupé sur les arêtes du relief (carreaux de 8 m et leur diagonale), l'herbe ne perce plus jamais la route
export function drape(g){const n0=g.i.length;if(!n0)return;const I=g.i.a,P=g.p.a,U=g.u.a,L=g.l,C=g.c.length?g.c.a:null,out=[],E=1e-3;const pt=i=>{const x=P[i*3],z=P[i*3+2];return[x,z,P[i*3+1]-hAt(x,z),U[i*2],U[i*2+1],L?L[i*2]:0,L?L[i*2+1]:0,C?C[i*3]:0,C?C[i*3+1]:0,C?C[i*3+2]:0]},F=[p=>(p[0]+HX)/8,p=>(HY-p[1])/8,p=>(p[0]+HX)/8-(HY-p[1])/8];const neufs=[];
 for(let t=0;t<n0;t+=3){const ia=I[t],ib=I[t+1],ic=I[t+2];let po=null;const T0=[pt(ia),pt(ib),pt(ic)];for(const f of F){const v=T0.map(f),mi=Math.min(...v)+E,ma=Math.max(...v)-E;for(let k=Math.ceil(mi);k<ma;k++){po=po||[T0];const nx=[];for(const p of po){const A=[],B=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],da=f(a)-k,db=f(b)-k;if(da<=0)A.push(a);if(da>=0)B.push(a);if(da*db<0){const m=da/(da-db),q=a.map((x,j)=>x+(b[j]-x)*m);A.push(q);B.push(q)}}if(A.length>2)nx.push(A);if(B.length>2)nx.push(B)}po=nx}}
  if(!po){out.push(ia,ib,ic);continue}for(const p of po)neufs.push(p)}
 g.i=new Tab(Uint32Array);for(let i=0;i<out.length;i+=3)g.i.push(out[i],out[i+1],out[i+2]);const cc=C?{}:undefined;for(const p of neufs){let b=-1;p.forEach((q,i)=>{if(C){cc.r=q[7];cc.g=q[8];cc.b=q[9]}const v=g.v(q[0],hAt(q[0],q[1])+q[2],q[1],q[3],q[4],0,1,0,cc);if(L)L.push(q[5],q[6]);if(!i)b=v});for(let i=1;i+1<p.length;i++)g.i.push(b,b+i,b+i+1)}}
// un grand maillage de détails découpé en cellules : les sommets restent communs, chaque cellule a sa liste de triangles et sa distance
const FINS=[];export function ajouteFin(k,o,d,C=48){const g=o.geometry,ix=g.index.array,P=g.attributes.position.array,L=new Map();for(let i=0;i<ix.length;i+=3){const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3,x=(P[a]+P[b]+P[c])/3,z=(P[a+2]+P[b+2]+P[c+2])/3,q=Math.floor(x/C)*4096+Math.floor(z/C);let l=L.get(q);if(!l)L.set(q,l=[]);l.push(ix[i],ix[i+1],ix[i+2])}
 for(const l of L.values()){const n=new T.BufferGeometry();for(const a in g.attributes)n.setAttribute(a,g.attributes[a]);n.setIndex(new T.BufferAttribute(ix instanceof Uint16Array?Uint16Array.from(l):Uint32Array.from(l),1));const b=new T.Box3(),v=new T.Vector3();for(const i of l)b.expandByPoint(v.fromArray(P,i*3));n.boundingSphere=b.getBoundingSphere(new T.Sphere());n.index.onUpload(parti);const m=new T.Mesh(n,o.material);m.matrixAutoUpdate=false;m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;m.visible=false;W.group.add(m);const s=n.boundingSphere;FINS.push([m,s.center.x,s.center.z,d+s.radius])}for(const a in g.attributes)g.attributes[a].onUpload(parti)}

// ---------- sol : herbe, terre, enrobé et gravier photographiés, placés d'après la photo aérienne
let bruit;const tBruit=()=>bruit=bruit||(()=>{const t=canvas(256,256,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(const[n,r,a]of[[60,46,.16],[260,20,.16],[1500,8,.14],[9000,2.4,.16]])for(let i=0;i<n;i++){const v=rnd(i+r)>.5?255:0,x=rnd(i+.3+r)*w,y=rnd(i+.7+r)*h;for(const[p,q]of[[0,0],[w,0],[-w,0],[0,h],[0,-h]]){if(Math.abs(x+p-w/2)>w/2+r*1.3||Math.abs(y+q-h/2)>h/2+r*1.3)continue;const l=g.createRadialGradient(x+p,y+q,0,x+p,y+q,r*1.3);l.addColorStop(0,`rgba(${v},${v},${v},${a})`);l.addColorStop(1,`rgba(${v},${v},${v},0)`);g.fillStyle=l;g.fillRect(x+p-r*1.3,y+q-r*1.3,r*2.6,r*2.6)}}});t.colorSpace=T.NoColorSpace;return t})();
// emprises des bâtiments, rangées par case pour toutes les vérifications de voisinage
export function emprises(M){corrige(M);W.em=[];W.eg=new Map();M.b.forEach((b,bi)=>{const P0=und(b[0]);if(P0.length<3)return;let ar=0,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,cx=0,cy=0;P0.forEach((p,i)=>{const q=P0[(i+1)%P0.length];ar+=p[0]*q[1]-q[0]*p[1];cx+=p[0];cy+=p[1];x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});cx/=P0.length;cy/=P0.length;const f=b[2],eave=f[0]?f[1]-f[2]*f[7]:f[1];if(eave<1.2||Math.abs(cx)>HX||Math.abs(cy)>HY)return;const e={bi,P:ar>0?P0:[...P0].reverse(),area:Math.abs(ar/2),cx,cy,base:b[1]/10-Z0,top:f[1],eave:Math.max(eave,1.9),f};W.em[bi]=e;for(let i=Math.floor(x0/16);i<=Math.floor(x1/16);i++)for(let j=Math.floor(y0/16);j<=Math.floor(y1/16);j++)hashAdd(W.eg,i*4096+j,e)});
 // maisons vues plates par le survol : on leur rend leurs deux pans, faîtage parallèle à la rue quand elles sont mitoyennes
 W.nPans=0;for(const e of W.em){if(!e||e.f[0]||FILMEES[e.bi]||M.b[e.bi][4])continue;const lg=LONGS[e.bi];if(!lg&&(e.area<46||e.area>330||e.top<4.4||e.top>8.4||Math.hypot(e.cx-257,e.cy-144)<135))continue;let mi=null;if(!lg)for(let i=0,n=e.P.length;i<n;i++){const a=e.P[i],b=e.P[(i+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<5)continue;const nx=(b[1]-a[1])/L,ny=-(b[0]-a[0])/L,o=dansBati((a[0]+b[0])/2+nx*.5,-((a[1]+b[1])/2+ny*.5),e.bi);if(o&&o.area>40){mi=Math.atan2(ny,nx);break}}const eg=lg||Math.max(2.5,e.top-(e.top>6.2?1.5:1.1)),r=deuxPans(e.P,eg,mi===null?undefined:mi,.58+.24*rnd(e.bi+.3));if(!r||r.f[7]>7.5||e.area/r.A<(lg?.5:.70))continue;W.nPans++;e.f=M.b[e.bi][2]=r.f;e.top=r.f[1];e.eave=eg}}
// bâtiment sous un point (x, z), autre que « sauf »
export function dansBati(x,z,sauf=-1){for(const e of W.eg.get(Math.floor(x/16)*4096+Math.floor(-z/16))||[])if(e.bi!=sauf&&inP(x,-z,e.P))return e;return null}
// mur le plus proche à moins de R mètres : [distance, normale x, normale z, hauteur du haut du mur]
export function mur(x,z,R=6,bas=-1e9){let b=null,bd=R;const n=Math.ceil(R/8);for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)for(const s of W.segs.get(HK(x+i*8,z+j*8))||[]){if(s[6]<bas)continue;const d=segD(s,x,z);if(d<bd){bd=d;b=s}}return b?[bd,b[4],b[5],b[6]]:null}
// vrai si un disque de rayon r est libre : ni mur, ni clôture, ni haie, ni tronc, ni poteau
export function libre(x,z,r,o={}){if(dansBati(x,z))return false;if(mur(x,z,r))return false;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const k=HK(x+i*8,z+j*8);if(!o.cloture&&W.fence)for(const f of W.fence.get(k)||[])if(segD(f,x,z)<r+.08)return false;for(const t of W.trees.get(k)||[])if(Math.hypot(t[0]-x,t[1]-z)<r+t[2])return false;if(!o.haie)for(const b of W.low.get(k)||[])if(Math.hypot(Math.max(0,Math.abs(x-b[0])-b[2]),Math.max(0,Math.abs(z-b[1])-b[3]))<r)return false}if(!o.boutique)for(const s of W.shops)if(Math.abs(s.x-x)<6&&Math.abs(s.z-z)<6){const a=(x-s.x)*s.nx+(z-s.z)*s.nz,l=Math.abs((x-s.x)*s.nz-(z-s.z)*s.nx);if(a>-1.6&&a<1.4+r&&l<1.3+r)return false}return true}

export async function build(M,plan,petit,etapes,step){W.M=M;emprises(M);const G=W.group,mt=matSol(plan,petit,tBruit);
 for(let j=0;j<8;j++)for(let i=0;i<10;i++){const g=new Geo();for(let b=0;b<=32;b++)for(let a=0;a<=32;a++){const x=-HX+i*TS+a*8,y=-HY+j*TS+b*8,h=hAt(x,-y);const dx=hAt(x+8,-y)-hAt(x-8,-y),dy=hAt(x,-y-8)-hAt(x,-y+8);const n=new T.Vector3(-dx/16,1,dy/16).normalize();g.v(x,h,-y,a/32,b/32,n.x,n.y,n.z)}
  for(let b=0;b<32;b++)for(let a=0;a<32;a++){const k=b*33+a;g.i.push(k,k+1,k+34,k,k+34,k+33)}const m=g.mesh(mt);m.receiveShadow=true;m.renderOrder=-5;W.tiles.push({i,j,cx:-HX+(i+.5)*TS,cz:HY-(j+.5)*TS,l:[]});ajoute(W.tiles.length-1,m,1400)}
 {const g=new T.Mesh(new T.RingGeometry(1200,5000,40).rotateX(-Math.PI/2),new Mate({color:0x4c5c38}));g.position.y=-3;G.add(g)}
 await step('Les rues');rues(M,G,petit,mt);W.dedans=inBuilding;for(const[n,f]of etapes){await step(n);f(M,G)}return W}

function resample(l,d){const o=[l[0]];for(let i=0;i+1<l.length;i++){const a=l[i],b=l[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/d));for(let k=1;k<=n;k++)o.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}return o}
export {resample};
function ribbon(g,l,o0,o1,dy,us,cap=0,la=0){// l en (x,z)
 let s=0,prev=null;const n=l.length;for(let i=0;i<n;i++){const a=l[Math.max(0,i-1)],b=l[Math.min(n-1,i+1)];let dx=b[0]-a[0],dz=b[1]-a[1];const L=Math.hypot(dx,dz)||1;dx/=L;dz/=L;if(i)s+=Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]);let[x,z]=l[i];if(cap){if(i==0){x-=dx*cap;z-=dz*cap}if(i==n-1){x+=dx*cap;z+=dz*cap}}
 const rx=-dz,rz=dx;const A=[x+rx*o0,z+rz*o0],B=[x+rx*o1,z+rz*o1];const p=g.v(A[0],hAt(...A)+dy,A[1],o0/us,s/us,0,1,0);g.v(B[0],hAt(...B)+dy,B[1],o1/us,s/us,0,1,0);if(la)(g.l=g.l||[]).push(0,la,1,la);if(prev!==null)g.i.push(prev,prev+1,p,prev+1,p+1,p);prev=p}}
// teinte des trottoirs relevée du ciel : une ombre y vire au violet, on revient à de vrais revêtements (gris, enrobé rouge, sable)
const teinteSol=h=>{const c=new T.Color().setHex(h,T.SRGBColorSpace),t={};c.getHSL(t,T.SRGBColorSpace);const a=Math.max(c.r,c.g,c.b),b=Math.min(c.r,c.g,c.b);if((a-b)/a<.45){const m=(c.r+c.g+c.b)/3;return c.setRGB(m+(c.r-m)*.5,m+(c.g-m)*.45,m+(Math.min(c.b,c.r*1.02)-m)*.5)}if(t.h>.68||t.h<.06)return c.setRGB(1.62,.70,.54);return c.setRGB(1.25,1.02,.72)};
// dans la rue, presque tous les trottoirs sont en enrobé noir : la teinte vue du ciel ne garde qu'une nuance
const noirSol=(h,k)=>{const c=teinteSol(h),v=rnd(k*3.7+.4);if(v>.97)return c;const m=(c.r+c.g+c.b)/3,g=.40+.20*rnd(k*1.9)+.10*Math.min(1,m);return c.setRGB(g*(.985+.05*(c.r/m-1)),g,g*(1.02+.05*(c.b/m-1)))};
function rues(M,G,petit,mt){const blanc3=new T.Color(1,1,1);
 const fins=[];
 const an=petit?6:12,rel=n=>petit?{}:{normalMap:tx(n,0,8),normalScale:new T.Vector2(.9,.9)};
 // chaussée : enrobé photographié, bandes de roulement, bords encrassés, reprises
 const sols=W.matRue=matRue(tBruit);
 const pol=f=>({depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-f,polygonOffsetUnits:-f*2});const tb=tx('bitume',1,an);
 const mats=[sols({color:0xd8d4cc,map:tb,...pol(2)},0),sols({map:tb,...rel('bitume_n'),...pol(3)},1),sols({color:0xf1f0ea,transparent:true,...pol(4)},2)],mB=sols({vertexColors:true,color:0xb9b2a8,map:tx('dalle',1,an),...rel('dalle_n'),side:T.DoubleSide},4),mE=sols({vertexColors:true,color:0xffffff,map:tb,...rel('bitume_n'),side:T.DoubleSide},3),mK=sols({color:0xf2efe8,map:tx('granit',1,4)},0,1);const gs=W.tiles.map(()=>[new Geo(),new Geo(),new Geo(),new Geo(),new Geo(),new Geo(),new Geo(),new Geo(),new Geo()]);const mCa=sols({color:0xc9c4b8,map:tx('granit',1,4),side:T.DoubleSide,...pol(5)},0,1),mJ=sols({color:0xe0ac16,transparent:true,side:T.DoubleSide,...pol(6)},2);
 M.r.forEach((r,ri)=>{const l=und(r[0]).map(p=>[p[0],-p[1]]);const foot=/Sentier|Escalier|Chemin/.test(r[1]);if(l.length<2)return;const m=l[l.length>>1];if(Math.abs(m[0])>HX-6||Math.abs(m[1])>HY-6)return;const w=(r[2]||(/empierr/.test(r[1])?3.5:4.5))+.7;const R={l,w,name:r[5],imp:r[6],one:r[4],foot,nat:r[1],bt:M.bt[ri]};W.roads.push(R);
  const q=resample(l,3);for(let i=0;i<q.length;i+=2)hashAdd(W.rpts,Math.floor(q[i][0]/32)*4096+Math.floor(q[i][1]/32),[q[i][0],q[i][1],R,i]);
  if(foot||/empierr/.test(r[1]))return;const t=gs[tileOf(m[0],-m[1])];if(!/autoroutier|Bretelle/.test(r[1]))ribbon(t[0],q,-w/2-1.8,w/2+1.8,.03,3,.5);ribbon(t[1],q,-w/2,w/2,.05,3,.8,w);const slab=m[0]>40&&m[0]<175&&m[1]>120&&m[1]<232,KC=slab?[blanc3,blanc3]:[0,1].map(k=>M.tc?noirSol(M.tc[ri*2+k],ri*2+k):blanc3);
  // trottoirs relevés et bordures de granit
  const s0=[0];for(let i=1;i<l.length;i++)s0.push(s0[i-1]+Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]));const en=s=>{let i=1;while(i<l.length-1&&s0[i]<s)i++;const f=(s-s0[i-1])/((s0[i]-s0[i-1])||1),a=l[i-1],b=l[i],D=s0[i]-s0[i-1]||1;return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,(b[0]-a[0])/D,(b[1]-a[1])/D]};
  [[-1,R.bt?.[0]],[1,R.bt?.[1]]].forEach(([sd,B])=>{for(let k=0;k<(B||[]).length;k+=2){const a=B[k]/10,b=B[k+1]/10,n=Math.max(2,Math.ceil((b-a)/3));let p1=-1,p2=-1,ca0=0,ja0=0;for(let i=0;i<=n;i++){const s=a+(b-a)*i/n,[x,z,dx,dz]=en(s),rx=-dz*sd,rz=dx*sd,H=(i==0||i==n)?.05:.13,ex=sansTrottoir(x+rx*(w/2+.8),z+rz*(w/2+.8));if(ex==2){p1=p2=-1;ca0=ja0=0;continue}const at=o=>{const X=x+rx*(w/2+o),Z=z+rz*(w/2+o);return[X,hAt(X,Z),Z]},A=at(0),C=at(.17),D=at(1.8);const g=t[3],e=g.v(A[0],A[1]-.02,A[2],-.16,s/2.4,-rx,0,-rz);g.v(A[0],A[1]+H,A[2],0,s/2.4,-rx,0,-rz);g.v(A[0],A[1]+H,A[2],0,s/2.4,0,1,0);g.v(C[0],C[1]+H,C[2],.1,s/2.4,0,1,0);const ca1=ca0,ja1=ja0;{const E0=at(-.27);t[7].v(E0[0],E0[1]+.058,E0[2],.08,s/1.9,0,1,0);t[7].v(A[0],A[1]+.070,A[2],.60,s/1.9,0,1,0);ca0=1}ja0=0;if(jaune(A[0],-A[2],rx)){ja0=1;t[8].v(A[0]-rx*.004,A[1]+.055,A[2]-rz*.004,0,s/9,-rx,0,-rz);t[8].v(A[0]-rx*.004,A[1]+H+.003,A[2]-rz*.004,.1,s/9,-rx*.6,.8,-rz*.6);t[8].v(C[0],C[1]+H+.004,C[2],.2,s/9,0,1,0)}const kc=KC[sd<0?0:1],h=t[slab?4:5],f=h.v(C[0],C[1]+H,C[2],.07,s/2.4,0,1,0,kc);h.v(D[0],D[1]+H,D[2],.75,s/2.4,0,1,0,kc);h.v(D[0],D[1]+H,D[2],.75,s/2.4,rx,0,rz,kc);h.v(D[0],D[1]-.05,D[2],.83,s/2.4,rx,0,rz,kc);if(p1>=0){const Q=(G,a,b,c,d)=>sd<0?G.i.push(a,c,b,a,d,c):G.i.push(a,b,c,a,c,d);{const n7=t[7].p.length/3;if(n7>=4&&ca1)Q(t[7],n7-4,n7-3,n7-1,n7-2);const n8=t[8].p.length/3;if(n8>=6&&ja1&&ja0){Q(t[8],n8-6,n8-5,n8-2,n8-3);Q(t[8],n8-5,n8-4,n8-1,n8-2)}}Q(g,p1,p1+1,e+1,e);Q(g,p1+2,p1+3,e+3,e+2);if(!ex&&p2>=0){Q(h,p2,p2+1,f+1,f);Q(h,p2+2,p2+3,f+3,f+2)}}p1=e;p2=ex?-1:f}fins.push([t,R,sd,a,b,en,slab,KC[sd<0?0:1]])}});
  if(r[6]<=4&&r[4]=='Double sens'&&w>5){const f=resample(l,1.5);for(let i=5;i+2<f.length-4;i+=6)if(sansTrottoir(f[i+1][0],f[i+1][1])!=2)ribbon(t[2],f.slice(i,i+3),-.06,.06,.06,9)}});
 // derrière le trottoir : l'enrobé file jusqu'au pied du mur ; sans mur, le terrain remonte en pente douce
 const autre=(x,z,R)=>{const n=nearRoad(x,z,9,1);return n&&n.r!=R&&n.d<n.r.w/2+.4};
 for(const[t,R,sd,a,b,en,slab,kc]of fins){const n=Math.max(2,Math.ceil((b-a)/1.5)),L=[];for(let i=0;i<=n;i++){const s=a+(b-a)*i/n,[x,z,dx,dz]=en(s),rx=-dz*sd,rz=dx*sd,o0=R.w/2+1.8;let e=0,mu=0;for(let o=.25;o<=4.2;o+=.25){const X=x+rx*(o0+o),Z=z+rz*(o0+o);if(autre(X,Z,R))break;if(dansBati(X,Z)){mu=1;e=o+.15;break}}
   L.push({s,x,z,rx,rz,o0,e,mu,H:i==0||i==n?.05:.13})}
  // un mur isolé ne crée pas de languette : il faut deux points voisins
  L.forEach((q,i)=>{q.k=q.mu&&((L[i-1]?.mu)||(L[i+1]?.mu))?1:0});
  const g=t[slab?4:5],h=t[6],Q=(G,a,b,c,d)=>sd<0?G.i.push(a,c,b,a,d,c):G.i.push(a,b,c,a,c,d);let p=null;
  for(const q of L){if(sansTrottoir(q.x+q.rx*(q.o0-1),q.z+q.rz*(q.o0-1))){p=null;continue}const A=o=>{const X=q.x+q.rx*(q.o0+o),Z=q.z+q.rz*(q.o0+o);return[X,hAt(X,Z),Z]};const e=q.k?q.e:.02,D0=A(0),E1=A(e),F=A(e+1.1);const c={};c.a=g.v(D0[0],D0[1]+q.H-.001,D0[2],.75,q.s/2.4,0,1,0,kc);c.b=g.v(E1[0],E1[1]+q.H-.001,E1[2],.75+e/2.4,q.s/2.4,0,1,0,kc);c.c=h.v(E1[0],E1[1]+q.H-.004,E1[2],0,0,q.rx*.1,.99,q.rz*.1);c.d=h.v(F[0],F[1]-.02,F[2],0,0,q.rx*.1,.99,q.rz*.1);if(p){if(q.k||p.k)Q(g,p.a,p.b,c.b,c.a);Q(h,p.c,p.d,c.d,c.c)}c.k=q.k;p=c;
   for(let o=0;o<=e+1;o+=.5){const P2=A(o);const key=Math.floor(P2[0])*4096+Math.floor(P2[2]);W.rel.set(key,Math.max(W.rel.get(key)||0,o<=e+.01?q.H-.01:(q.H)*(1-(o-e)/1.1)))}}}
 // passages piétons, lignes de stop et de cédez-le-passage (OSM)
 for(const o of M.os){const x=o[1],z=-o[2];if(!/crossing|^stop|give_way/.test(o[0]))continue;const n=nearRoad(x,z,9,1);if(!n)continue;const[a,b]=n.dir,w=n.r.w,g=gs[tileOf(x,o[2])][2];if(o[0]=='crossing')for(let k=-w/2+.35;k<w/2-.2;k+=1){const cx=n.x-b*k,cz=n.z+a*k;ribbon(passageJaune(n.x,-n.z)?gs[tileOf(x,o[2])][8]:g,[[cx-a*1.5,cz-b*1.5],[cx+a*1.5,cz+b*1.5]],-.25,.25,.065,9)}else{const st=o[0]=='stop';for(let k=.15;k<w/2-.2;k+=st?w:.75)ribbon(g,[[n.x-b*k,n.z+a*k],[n.x-b*Math.min(w/2-.15,k+(st?w:.45)),n.z+a*Math.min(w/2-.15,k+(st?w:.45))]],-.25,.25,.065,9)}}
 for(const t of gs){drape(t[0]);drape(t[1]);drape(t[2])}
 gs.forEach((t,k)=>t.forEach((g,i)=>{const m=g.mesh(i<3?mats[i]:i==3?mK:i==4?mB:i==5?mE:i==7?mCa:i==8?mJ:mt);if(m){m.receiveShadow=true;if(i<3)m.renderOrder=-4+i;if(i>6)m.renderOrder=-1.5+i*.05;ajoute(k,m,i==2?380:i>2?300:1200)}}));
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
let vx0=1e9,vz0=1e9;export function voir(x,z,portee=1){if(Math.hypot(x-vx0,z-vz0)<9)return;vx0=x;vz0=z;for(const t of W.tiles){const d=Math.hypot(Math.max(0,Math.abs(t.cx-x)-TS/2),Math.max(0,Math.abs(t.cz-z)-TS/2));for(const[m,D]of t.l)m.visible=d<D*portee}for(const[m,x0,z0,D]of FINS)m.visible=Math.hypot(x0-x,z0-z)<D*(portee<1?.8:1)}
