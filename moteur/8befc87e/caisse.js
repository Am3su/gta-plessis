// La carrosserie entière contre le décor : le véhicule est un rectangle orienté (coins à peine arrondis), confronté aux murs,
// clôtures, troncs, haies, murets et objets fixes. Commun au joueur, à la circulation, à la police, aux garées et aux voitures poussées.
import {W,HK,HX,HY} from './monde.js';
import {detache} from './objets.js';
import {gab,recouvre,sortie} from './evite.js';
// ---------- obstacles ramenés à une seule forme ; g : 0 mur (une face), 1 clôture (deux faces), 2 rond, 3 boîte
const PR=new WeakMap(),CEL=new Map();
const forme=(g,x,z,ux,uz,hx,hz,nx,nz,o)=>({g,x,z,ux,uz,hx,hz,nx,nz,R:g==2?hx:Math.hypot(hx,hz),o,m:0,d:0,ax:0,az:0,q:0,c:0});
// une clôture a l'épaisseur de son muret et de son chaperon (14 cm de part et d'autre)
const trait=(s,g)=>{const dx=s[2]-s[0],dz=s[3]-s[1],L=Math.hypot(dx,dz)||1e-6;return forme(g,(s[0]+s[2])/2,(s[1]+s[3])/2,dx/L,dz/L,L/2,g?.14:0,g?0:s[4],g?0:s[5],null)};
const FAIT=[s=>trait(s,0),s=>trait(s,1),t=>forme(2,t[0],t[1],1,0,t[2],t[2],0,0,null),b=>forme(3,b[0],b[1],1,0,b[2],b[3],0,0,null),o=>o.r?forme(2,o.x,o.z,1,0,o.r,o.r,0,0,o):forme(3,o.x,o.z,o.dx,o.dz,o.hx,o.hz,0,0,o)];
function cellule(k){const S=[W.segs.get(k),W.fence&&W.fence.get(k),W.trees.get(k),W.low.get(k),W.obj.get(k)];let n=0;for(let i=0;i<5;i++)if(S[i])n+=S[i].length;let q=CEL.get(k);if(q&&q.n==n)return q;q=[];q.n=n;for(let i=0;i<5;i++)for(const s of S[i]||[]){let p=PR.get(s);if(!p){PR.set(s,p=FAIT[i](s));p.src=s;p.ty=i;p.mou=i==2&&s[3]==1}q.push(p)}CEL.set(k,q);return q}
const LI=[];let NL=0,TOUR=0;
function amas(x,z,R){TOUR++;NL=0;const i1=Math.floor((x+R+4.1)/8),j1=Math.floor((z+R+4.1)/8);for(let i=Math.floor((x-R-4.1)/8);i<=i1;i++)for(let j=Math.floor((z-R-4.1)/8);j<=j1;j++){const C=cellule(i*4096+j);for(let n=0;n<C.length;n++){const p=C[n];if(p.m==TOUR)continue;p.m=TOUR;const D=p.R+R;if(Math.abs(p.x-x)<D&&Math.abs(p.z-z)<D&&!(p.o&&p.o.off)&&!p.src.off)LI[NL++]=p}}return NL}
// ---------- rectangle (centre x,z ; avant s,k ; demi-longueur L ; demi-largeur H) contre un obstacle : profondeur la plus faible et axe de sortie
const CO=.09;
function touche(p,x,z,s,k,L,H){const X=p.x-x,Z=p.z-z,f=X*s+Z*k,l=X*k-Z*s;
 if(p.g==2){const a=L-CO,b=H-CO,cf=f<-a?-a:f>a?a:f,cl=l<-b?-b:l>b?b:l,u=f-cf,v=l-cl,d=Math.hypot(u,v);let e,nf,nl;if(d>1e-5){e=p.hx+CO-d;if(e<=0)return 0;nf=-u/d;nl=-v/d}else{const ef=L-Math.abs(f),el=H-Math.abs(l);if(el<ef+.08){e=el+p.hx;nf=0;nl=l>0?-1:1}else{e=ef+p.hx;nf=f>0?-1:1;nl=0}}
  p.d=e;p.ax=nf*s+nl*k;p.az=nf*k-nl*s;p.q=cf;p.c=cl;return e}
 const cu=p.ux*s+p.uz*k,cl=p.ux*k-p.uz*s,A=Math.abs(cu),B=Math.abs(cl);
 const ef=L+p.hx*A+p.hz*B-Math.abs(f);if(ef<=0)return 0;const el=H+p.hx*B+p.hz*A-Math.abs(l);if(el<=0)return 0;
 const u=-(X*p.ux+Z*p.uz),v=X*p.uz-Z*p.ux,eu=p.hx+(L-CO)*A+(H-CO)*B+CO-Math.abs(u);if(eu<=0)return 0;const sv=(L-CO)*B+(H-CO)*A+CO,ev=p.hz+sv-Math.abs(v);if(ev<=0)return 0;
 let e,nx,nz,q,c,face=1;
 if(p.g==0){const w=-(X*p.nx+Z*p.nz);e=sv-w;nx=p.nx;nz=p.nz;if(w<0&&Math.abs(u)<p.hx)face=0}else{e=ev;const g=v<0?-1:1;nx=-p.uz*g;nz=p.ux*g;if(p.g==3&&eu<e){e=eu;const h=u<0?-1:1;nx=p.ux*h;nz=p.uz*h}}
 if(face&&(ef<e||el<e)){if(el<ef+.08){e=el;const g=l>0?-1:1;nx=k*g;nz=-s*g;const m=p.hx>L?f-cu*Math.max(-p.hx,Math.min(p.hx,f*cu+l*cl)):f;q=m<-L?-L:m>L?L:m;c=-g*H}else{e=ef;const g=f>0?-1:1;nx=s*g;nz=k*g;q=-g*L;c=l<-H?-H:l>H?H:l}}
 else{const nf=nx*s+nz*k,nl=nx*k-nz*s;q=Math.abs(nf)>.05?(nf>0?-L:L):p.hx<L?Math.max(-L,Math.min(L,f)):0;c=Math.abs(nl)>.05?(nl>0?-H:H):p.hx<H?Math.max(-H,Math.min(H,l)):0}
 p.d=e;p.ax=nx;p.az=nz;p.q=q;p.c=c;return e}
// ---------- sort la voiture de tout ce qu'elle touche, du plus profond au moins profond.
// f(nx,nz,q,c,e,p) est appelée à chaque contact (q : abscisse sur la voiture, c : côté) ; elle rend 1 pour tout arrêter
export const EPS=.008;
export function decor(b,f){const[L,H]=gab(b),R=Math.hypot(L,H)+.6;let s=Math.sin(b.a),k=Math.cos(b.a),hit=0;amas(b.x,b.z,R);
 for(let t=0;t<7&&NL;t++){let m=0,p=null;for(let i=0;i<NL;i++){const q=LI[i];if(q.o&&q.o.off||q.src.off||q.mou)continue;const e=touche(q,b.x,b.z,s,k,L,H);if(e>m){m=e;p=q}}if(m<EPS)break;hit++;b.x+=p.ax*(m+.002);b.z+=p.az*(m+.002);if(f&&f(p.ax,p.az,p.q,p.c,m,p))return hit}
 const mx=HX-14,mz=HY-14;if(Math.abs(b.x)>mx){b.x=Math.sign(b.x)*mx;hit++;f&&f(-Math.sign(b.x),0,0,0,.1,null)}if(Math.abs(b.z)>mz){b.z=Math.sign(b.z)*mz;hit++;f&&f(0,-Math.sign(b.z),0,0,.1,null)}return hit}
// profondeur restante, sans rien bouger
export function fond(b,x=b.x,z=b.z,a=b.a,m=0){const[L,H]=gab(b);let r=0;amas(x,z,Math.hypot(L,H)+m+.1);const s=Math.sin(a),k=Math.cos(a);for(let i=0;i<NL;i++){if(LI[i].mou&&!m)continue;const e=touche(LI[i],x,z,s,k,L+m,H+m);if(e>r)r=e}return r}
// ---------- décalage latéral qui dégage le décor à une place donnée : [vers +l, vers -l, face bouchée], l le long de (cos a, -sin a)
const EC=[0,0,0];
export function ecarte(x,z,a,L,H){EC[0]=EC[1]=EC[2]=0;amas(x,z,Math.hypot(L,H)+.1);const s=Math.sin(a),k=Math.cos(a);for(let i=0;i<NL;i++){const p=LI[i];if(p.mou)continue;const e=touche(p,x,z,s,k,L,H);if(e<EPS)continue;const l=(p.x-x)*k-(p.z-z)*s,cu=Math.abs(p.ux*s+p.uz*k),cl=Math.abs(p.ux*k-p.uz*s);let d=p.g==2?H+p.hx-Math.abs(l):H+p.hx*cl+p.hz*cu-Math.abs(l),g=l>0?1:0;if(p.g<2||p.hx>2){const nl=p.ax*k-p.az*s;if(Math.abs(nl)>.3&&e/Math.abs(nl)<d){d=e/Math.abs(nl);g=nl>0?0:1}}if(d>2.4)EC[2]=1;else EC[g]=Math.max(EC[g],d)}return EC}
// ---------- objets légers : renversés par n'importe quelle partie de la caisse lancée assez vite
export function renverse(b,vx,vz,cb){const V=vx*vx+vz*vz;if(V<.2)return;const[L,H]=gab(b),s=Math.sin(b.a),k=Math.cos(b.a);amas(b.x,b.z,Math.hypot(L,H)+.1);const n=NL;for(let i=0;i<n;i++){const p=LI[i],o=p.o;if(!o||!o.seuil||o.off)continue;if(!touche(p,b.x,b.z,s,k,L+.02,H+.02))continue;const vn=-(p.ax*vx+p.az*vz);if(vn<o.seuil)continue;const mr=o.m/(o.m+b.kg);if(detache(o,vx,vz,b.x+s*p.q+k*p.c,b.z+k*p.q-s*p.c)){b.v*=1-mr*1.25-(o.seuil>6?.16:.012);cb?.(o,vn,p.q)}}}
// ---------- végétation : un fourré freine et s'écrase, un jeune arbre casse, une haie s'ouvre. Rien de tout cela n'arrête net une voiture lancée
// cb(genre, vitesse du choc, abscisse sur la voiture, côté)
export function vegetal(b,vx,vz,dt,cb){const V=Math.hypot(vx,vz);if(V<.3||!W.ecrase)return 0;const[L,H]=gab(b),s=Math.sin(b.a),k=Math.cos(b.a),lourd=b.kg>400;let n=0;amas(b.x,b.z,Math.hypot(L,H)+.3);const N=NL;
 for(let i=0;i<N;i++){const p=LI[i],t=p.src;if(t.off)continue;if(p.ty==2){if(!t[3])continue;if(!touche(p,b.x,b.z,s,k,L+.05,H+.05))continue;const q=p.q,c=p.c,vn=-(p.ax*vx+p.az*vz);if(t[3]==1){n++;if(V>(lourd?1.6:3)){const o=W.ecrase(t);if(o)cb?.('fourre',V,q,c,o)}}else if(t[3]==2&&lourd&&vn>5.5){const o=W.abat(t,vx,vz);if(o){b.v*=.74;cb?.('arbre',vn,q,c,o)}}}
  else if(lourd&&(p.ty==3&&!t[4]&&t.h||p.o&&p.o.haie&&!p.o.off)){if(!touche(p,b.x,b.z,s,k,L+.05,H+.05))continue;const q=p.q,c=p.c,vn=-(p.ax*vx+p.az*vz),x=b.x+s*q+k*c,z=b.z+k*q-s*c,E=p.ty==3?t.h:p.o.haie;if(vn>3.2&&W.trouee(E,x,z,H+.35)){b.v*=.80;cb?.('haie',vn,q,c,{x,z,h:E[5]});return n}}}
 if(n){const f=(.8+.75*V)*Math.min(2,n)*dt;b.v-=Math.sign(b.v)*Math.min(Math.abs(b.v),f)}return n}
// ---------- ce que la voiture touche, pour les dégâts : forme, hauteur, matière
const MAT_=o=>/panneau|poteau|feu|lamp|barri|potelet|abri|candel|borne|grille|velo|arceau|mat/.test(o.t)?'metal':/pilier|muret|separ|beton|jardi|pierre|socle/.test(o.t)?'beton':/banc|bois|table|caisse/.test(o.t)?'bois':/poubelle|bac|cone|plast/.test(o.t)?'plastique':o.r&&o.r<.2?'metal':'beton';
export function decrit(p,b,q,c){if(!p)return{k:'mur',mat:'haie',y1:2.5,c};const[L,H]=gab(b),s=Math.sin(b.a),k=Math.cos(b.a),nf=Math.abs(p.ax*s+p.az*k),nl=Math.abs(p.ax*k-p.az*s),plat=Math.abs(q)>L-.07&&Math.abs(c)>H-.07||nf>.985||nl>.985,t=p.src;
 if(p.ty==0)return plat?{k:'mur',mat:'mur',c}:{k:'rond',r:.09,mat:'mur',c};if(p.ty==1)return{k:plat?'mur':'rond',r:.08,mat:'metal',y1:1.7,c};if(p.ty==2)return{k:'rond',r:Math.max(.08,Math.min(.6,t[2])),mat:'bois',c};
 if(p.ty==3)return{k:plat?'mur':'rond',r:.12,mat:t[4]?'mur':'haie',y1:t.h?.[5]||1.5,c};const o=p.o,tx=-p.az,tz=p.ax;return{k:o.r?'rond':'objet',r:o.r,hb:o.r?0:o.hx*Math.abs(o.dx*tx+o.dz*tz)+o.hz*Math.abs(-o.dz*tx+o.dx*tz),mat:o.haie?'haie':MAT_(o),y1:o.h||1,c}}
// ---------- deux carrosseries : [u,v,profondeur, abscisse sur a, abscisse sur b], u,v allant de a vers b
export function choc2(a,b){const e=sortie(a,b);if(!e||e[2]<=0)return null;const S=Math.sin(a.a),K=Math.cos(a.a),s=Math.sin(b.a),k=Math.cos(b.a),X=b.x-a.x,Z=b.z-a.z,q=Math.max(-a.s.L/2,Math.min(a.s.L/2,X*S+Z*K)),O=Math.max(-b.s.L/2,Math.min(b.s.L/2,-X*s-Z*k));return[-e[0],-e[1],e[2],q,O]}
export const proches=(a,b)=>{const R=(a.s.L+b.s.L)/2+.6;return Math.abs(a.x-b.x)<R&&Math.abs(a.z-b.z)<R};
export function fondAutos(c,L,x=c.x,z=c.z,a=c.a){let r=0;const[l,w]=gab(c),s=Math.sin(a),k=Math.cos(a);for(const b of L)if(b!=c&&!b.gone&&proches(c,b))r=Math.max(r,recouvre(x,z,s,k,l,w,b));return r}
// une voiture poussée glisse, s'arrête contre le décor, pousse la suivante
export function glisse(b,dt,L){const V=Math.hypot(b.sx,b.sz),n=Math.max(1,Math.ceil(V*dt/.16)),h=dt/n;for(let i=0;i<n;i++){const x=b.x,z=b.z,a=b.a;b.x+=b.sx*h;b.z+=b.sz*h;b.a+=b.sa*h;
  const f=(nx,nz)=>{const v=b.sx*nx+b.sz*nz;if(v<0){b.sx-=1.15*v*nx;b.sz-=1.15*v*nz}b.sa*=.6};decor(b,f);
  for(const o of L){if(o==b||o.gone||!proches(b,o))continue;const e=choc2(b,o);if(!e||e[2]<.01)continue;const[u,v,d]=e,lourd=o.bus||o.ai&&!o.vs.deux?1:o.kg/(o.kg+b.kg),w=(b.sx-(o.sx||0))*u+(b.sz-(o.sz||0))*v;b.x-=u*d*lourd;b.z-=v*d*lourd;if(lourd<1){const ox=o.x,oz=o.z;o.x+=u*d*(1-lourd);o.z+=v*d*(1-lourd);if(o.pk&&d>.004){o.pk.gone=1;o.pk=null;o.left=1}if(decor(o)){const g=choc2(b,o);if(g){b.x-=g[0]*g[2];b.z-=g[1]*g[2]}}if(ox!=o.x||oz!=o.z)o.bou=1}if(w>0){b.sx-=u*w*1.1*lourd;b.sz-=v*w*1.1*lourd;if(lourd<1){o.sx=(o.sx||0)+u*w*1.1*(1-lourd);o.sz=(o.sz||0)+v*w*1.1*(1-lourd);o.sa=(o.sa||0)}}}
  decor(b,f);const r=Math.max(fond(b),fondAutos(b,L));if(r>.05&&r>Math.max(fond(b,x,z,a),fondAutos(b,L,x,z,a))+.004){b.x=x;b.z=z;b.a=a;b.sx*=.2;b.sz*=.2;b.sa=0;break}}}
// conduite automatique contre le décor : la voiture glisse et s'aligne
export function longe(b,dt,L){const x=b.x,z=b.z;const n=decor(b,(nx,nz,q,c,e,p)=>{const s=Math.sin(b.a),k=Math.cos(b.a),nl=nx*k-nz*s,g=Math.abs(nl)>.12?Math.sign(nl):-Math.sign(c);if(Math.abs(q)>.3)b.a+=g*Math.sign(q)*Math.min(e*.5,1.1*dt)});
 if(L)for(const o of L){if(o==b||o.gone||!proches(b,o))continue;const e=choc2(b,o);if(e){b.x-=e[0]*e[2];b.z-=e[1]*e[2]}}return n}
// deux voitures restées prises l'une dans l'autre s'écartent, sans entrer dans le décor
export function degage(b,L){for(const o of L){if(o==b||o.gone||!proches(b,o))continue;const e=choc2(b,o);if(!e||e[2]<.045)continue;const x=b.x,z=b.z,d=Math.min(.06,e[2]-.02);b.x-=e[0]*d;b.z-=e[1]*d;if(fond(b)>.03){b.x=x;b.z=z}}}
// une place de stationnement est bonne si la caisse, avec sa marge, ne touche rien ; sinon on la décale un peu
export function gare(p,L,H,autres,pas=[0]){const s=Math.sin(p.a),k=Math.cos(p.a);const b={x:0,z:0,a:p.a,s:{L:2*L,Wd:2*H},vs:{}};for(const[d,l]of pas){const x=p.x+s*d+k*l,z=p.z+k*d-s*l;if(fond(b,x,z,p.a,.09)>0)continue;if(autres&&autres(x,z,s,k))continue;p.x=x;p.z=z;return true}return false}
