// Personnages, voitures, circulation, piétons, police
import * as T from 'three';
import {W,hAt,HK,segD,nearRoad,rnd,HX,HY,canvas,pied} from './monde.js';
import {velo} from './vie.js';
import {human,anim,oubli,RUE,charge} from './gens.js';
import {CAT,corps,roues,choc,neuf,accel,LUM} from './voitures.js';
export {LUM};

// ---------- voitures (catalogue et tôle dans voitures.js)
export {CAT,accel,neuf};
const SPEC={};for(const k in CAT){const c=CAT[k];SPEC[k]={n:c.n,L:c.L,Wd:c.l,H:c.H,wb:c.L*.61,max:c.v/3.6,w:c.w}}
const teintes=['#eef0f2','#eef0f2','#15171b','#24272c','#8d949b','#b9bec4','#5a6068','#1f3f73','#7d1520','#2f4a3f','#c4552a','#5d7fa3','#c9b48e'];const propre={r5:['#d8d23a','#3f9a5b','#eef0f2','#1f3f73'],twingo:['#e2b93a','#a33550','#5a9b6f','#15171b'],c3:['#eef0f2','#7f9db0','#a8442f','#15171b'],a110:['#1c56a8','#eef0f2'],a290:['#1c56a8','#eef0f2','#15171b'],golf:['#a01c22','#eef0f2','#15171b'],p911:['#c9ccd0','#15171b','#a01c22','#d9b23a'],m2:['#2b62b0','#15171b','#eef0f2'],duster:['#7b7f5c','#8d949b','#eef0f2'],p208:['#d9b23a','#eef0f2','#15171b','#8d949b','#1f3f73'],kangoo:['#eef0f2','#eef0f2','#8d949b']};
const tir=(k,r=Math.random())=>{const l=propre[k]||teintes;return l[r*l.length|0]};
export const cars=[];let cid=0;
export function mkCar(type,x,z,a,color){if(!CAT[type])type='clio';const s=SPEC[type],vs=corps(type,color||tir(type));vs.k=type;const c={id:++cid,type,s,o:vs.o,vs,x,z,a,v:0,lat:0,st:0,hp:100,ai:null,y:0,pit:0,rol:0,lx:x,lz:z,kg:CAT[type].kg};
 if(type=='police'){for(const X of[-1,1]){const t=canvas(256,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#12306e';g.font='800 50px Overpass,Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('POLICE',w/2,h/2+3)});const m=new T.Mesh(new T.PlaneGeometry(1.1,.27),new T.MeshLambertMaterial({map:t,transparent:true}));m.position.set(X*(s.Wd/2+.01),.8,.12);m.rotation.y=X*Math.PI/2;vs.o.add(m)}
  const br=new T.Mesh(new T.BoxGeometry(1.15,.05,.28),new T.MeshLambertMaterial({color:0x222428}));br.position.set(0,s.H+.03,-.1);vs.o.add(br);c.bl=[-1,1].map(X=>{const m=new T.Mesh(new T.BoxGeometry(.46,.1,.24),new T.MeshBasicMaterial({color:0x2050ff}));m.position.set(X*.32,s.H+.1,-.1);vs.o.add(m);return m})}
 W.scene.add(vs.o);cars.push(c);place(c);return c}
// choc en repère monde : normale (nx,nz) dirigée vers la voiture, vitesse d'impact
export function frappe(c,q,nx,nz,sp,cb){const s=Math.sin(c.a),k=Math.cos(c.a);const lx=nx*k-nz*s,lz=nx*s+nz*k;const w=c.s.Wd/2,L=c.s.L/2;let px=-lx*w,pz=q-lz*w;if(Math.abs(lz)>.6)pz=-Math.sign(lz)*L;else px=-Math.sign(lx||1)*w;pz=Math.max(-L,Math.min(L,pz));const r=choc(c.vs,px,.55,pz,lx,lz,sp);c.hp-=r.e*(r.av?62:34);c.tire=(c.vs.wd[1]-c.vs.wd[0])*.5+(c.vs.flat[1]-c.vs.flat[0])*.3;const wx=c.x+k*px+s*pz,wz=c.z-s*px+k*pz;cb?.(r,wx,c.y+.6,wz,c);return r}
export const rmCar=c=>{W.scene.remove(c.o);c.vs.m.dispose();c.vs.w.dispose();if(c.vs.own)c.vs.b.geometry.dispose();const i=cars.indexOf(c);if(i>=0)cars.splice(i,1);c.gone=1};
const vx=new T.Vector3(),vz=new T.Vector3(),vy=new T.Vector3(),mm=new T.Matrix4();
export function place(c){const s=Math.sin(c.a),k=Math.cos(c.a),w=c.s.wb/2,t=c.s.Wd/2;const f=hAt(c.x+s*w,c.z+k*w),b=hAt(c.x-s*w,c.z-k*w),l=hAt(c.x+k*t,c.z-s*t),r=hAt(c.x-k*t,c.z+s*t);vz.set(s*w*2,f-b,k*w*2).normalize();vx.set(k*t*2,l-r,-s*t*2).normalize();vy.crossVectors(vz,vx).normalize();vx.crossVectors(vy,vz);mm.makeBasis(vx,vy,vz);c.y=(f+b)/2+.09;{const d=(c.x-c.lx)*s+(c.z-c.lz)*k;c.lx=c.x;c.lz=c.z;const st=c.st||0;if(Math.abs(d)<4)c.vs.sp+=d/c.vs.G.r;if(!c.vs.ini||Math.abs(d)>1e-4||st!=c.vs.lst){c.vs.ini=1;c.vs.lst=st;roues(c.vs,st)}}c.o.position.set(c.x,c.y,c.z);c.o.quaternion.setFromRotationMatrix(mm);if(c.pit||c.rol){c.o.rotateX(c.pit);c.o.rotateZ(c.rol)}}
const TOTW=Object.values(CAT).reduce((a,c)=>a+c.w,0);export const pickType=()=>{let r=Math.random()*TOTW;for(const k in SPEC){r-=SPEC[k].w;if(r<0)return k}return'clio'};

// ---------- collisions (murs, troncs, murets)
export function push(x,z,r,y,over){let hit=0,nx=0,nz=0,hedge=0;const seen=[];const R=r>1?1:1;for(let i=-R;i<=R;i++)for(let j=-R;j<=R;j++){const k=HK(x+i*8,z+j*8);const S=W.segs.get(k);if(S)for(const s of S){const dx=s[2]-s[0],dz=s[3]-s[1],q=dx*dx+dz*dz||1;const t=Math.max(0,Math.min(1,((x-s[0])*dx+(z-s[1])*dz)/q)),X=x-s[0]-dx*t,Z=z-s[1]-dz*t,d=Math.hypot(X,Z);const side=(x-s[0])*s[4]+(z-s[1])*s[5];if(d<r||(t>0&&t<1&&side<0&&side>-1.2)){let e;if(t>0&&t<1){e=r-side;x+=s[4]*e;z+=s[5]*e;nx=s[4];nz=s[5]}else{const D=d||1;e=r-d;x+=X/D*e;z+=Z/D*e;nx=X/D;nz=Z/D}hit=Math.max(hit,1)}}
  if(!over)for(const f of W.fence.get(k)||[]){const dx=f[2]-f[0],dz=f[3]-f[1],q=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-f[0])*dx+(z-f[1])*dz)/q)),X=x-f[0]-dx*t,Z=z-f[1]-dz*t,d=Math.hypot(X,Z);if(d<r&&d>.0001){const e=r-d;x+=X/d*e;z+=Z/d*e;nx=X/d;nz=Z/d;hit=1}}
  for(const t of W.trees.get(k)||[]){const X=x-t[0],Z=z-t[1],d=Math.hypot(X,Z)||.01,e=r+t[2]-d;if(e>0){x+=X/d*e;z+=Z/d*e;nx=X/d;nz=Z/d;hit=1}}
  for(const b of W.low.get(k)||[]){const cx=Math.max(b[0]-b[2],Math.min(b[0]+b[2],x)),cz=Math.max(b[1]-b[3],Math.min(b[1]+b[3],z));const X=x-cx,Z=z-cz,d=Math.hypot(X,Z);if(d<r){if(!b[4]){hedge=1;continue}if(d>.001){const e=r-d;x+=X/d*e;z+=Z/d*e;nx=X/d;nz=Z/d;hit=1}}}}
 const mx=HX-14,mz=HY-14;if(Math.abs(x)>mx){x=Math.sign(x)*mx;hit=1;nx=-Math.sign(x);nz=0}if(Math.abs(z)>mz){z=Math.sign(z)*mz;hit=1;nz=-Math.sign(z);nx=0}
 return{x,z,hit,nx,nz,hedge}}

// ---------- personnages
export {human,anim};

// ---------- réseau routier
export const net={nodes:[],edges:[]};
export function graph(){const k=new Map();const nd=p=>{const q=Math.round(p[0])+','+Math.round(p[1]);if(!k.has(q)){k.set(q,net.nodes.length);net.nodes.push({x:p[0],z:p[1],e:[]})}return k.get(q)};
 for(const r of W.roads){if(r.foot||/empierr/.test(r.nat))continue;let l=r.l;if(r.one=='Sens inverse')l=[...l].reverse();const c=[0];for(let i=1;i<l.length;i++)c.push(c[i-1]+Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]));const a=nd(l[0]),b=nd(l[l.length-1]);if(c[c.length-1]<.5)continue;const e={r,l,c,len:c[c.length-1],a,b,one:r.one!='Double sens'};net.edges.push(e);net.nodes[a].e.push([e,1]);if(!e.one)net.nodes[b].e.push([e,-1]);}
 // composante principale atteignable
 const best={n:0};const vis=new Int32Array(net.nodes.length).fill(-1);net.nodes.forEach((n,i)=>{if(vis[i]>=0)return;const q=[i];vis[i]=i;let c=0;while(q.length){const a=q.pop();c++;for(const[e,d]of net.nodes[a].e){const b=d>0?e.b:e.a;if(vis[b]<0){vis[b]=i;q.push(b)}}}if(c>best.n){best.n=c;best.i=i}});net.edges.forEach(e=>e.ok=vis[e.a]==best.i||vis[e.b]==best.i)}
export function at(e,d,s){// position sur une arête, sens d
 const t=Math.max(0,Math.min(e.len,d>0?s:e.len-s));let i=1;while(i<e.c.length-1&&e.c[i]<t)i++;const a=e.l[i-1],b=e.l[i],L=e.c[i]-e.c[i-1]||1,f=(t-e.c[i-1])/L,dx=(b[0]-a[0])/L*d,dz=(b[1]-a[1])/L*d;return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,dx,dz]}
export function route(x0,z0,x1,z1,car=1){const near=(x,z)=>{let b=-1,d=1e9;net.nodes.forEach((n,i)=>{if(!n.e.length)return;const q=(n.x-x)**2+(n.z-z)**2;if(q<d){d=q;b=i}});return b};const A=near(x0,z0),B=near(x1,z1);const N=net.nodes,g=new Float64Array(N.length).fill(1e9),from=[],done=new Uint8Array(N.length);g[A]=0;const open=[A];const h=i=>Math.hypot(N[i].x-N[B].x,N[i].z-N[B].z);const f=new Float64Array(N.length);f[A]=h(A);while(open.length){let m=0;for(let i=1;i<open.length;i++)if(f[open[i]]<f[open[m]])m=i;const a=open.splice(m,1)[0];if(a==B)break;if(done[a])continue;done[a]=1;for(const[e,d]of N[a].e){const b=d>0?e.b:e.a,c=g[a]+e.len;if(c<g[b]){g[b]=c;f[b]=c+h(b);from[b]=[a,e,d];open.push(b)}}}
 const p=[];let c=B;while(from[c]&&c!=A){const[a,e,d]=from[c];const l=d>0?e.l:[...e.l].reverse();p.unshift(...l);c=a}p.push([x1,z1]);return{p,first:(()=>{let c=B,q=null;while(from[c]&&c!=A){q=from[c];c=from[c][0]}return q})()}}

// ---------- circulation
function spot(P,r0,r1){for(let k=0;k<24;k++){const a=Math.random()*6.28,d=r0+Math.random()*(r1-r0);const n=nearRoad(P.x+Math.sin(a)*d,P.z+Math.cos(a)*d,25,1);if(!n)continue;const e=net.edges.find(e=>e.r==n.r&&e.ok);if(e&&e.len>12)return e}return null}
const lane=(c,q)=>{const o=c.e.one?0:c.e.r.w*.24;return[q[0]-q[3]*o,q[1]+q[2]*o]};
export function spawnTraffic(P,r0=90,r1=230){const e=spot(P,r0,r1);if(!e)return;const d=e.one?1:Math.random()<.5?1:-1,s=2+Math.random()*(e.len-4),q=at(e,d,s);const p=lane({e},q);if(cars.some(c=>Math.hypot(c.x-p[0],c.z-p[1])<11))return;const c=mkCar(pickType(),p[0],p[1],Math.atan2(q[2],q[3]));Object.assign(c.ai={},{e,d,s,m:'t',v:7+Math.random()*4,block:0});c.v=6;return c}
export function next(c,goal){const A=c.ai,n=net.nodes[A.d>0?A.e.b:A.e.a];let o=n.e.filter(([e,d])=>!(e==A.e&&d==-A.d));if(!o.length)o=n.e;if(!o.length)return false;let ch;if(goal){let b=1e9;for(const x of o){const m=net.nodes[x[1]>0?x[0].b:x[0].a],d=Math.hypot(m.x-goal.x,m.z-goal.z)+Math.random()*25;if(d<b){b=d;ch=x}}}else ch=o[Math.random()*o.length|0];A.s=0;A.e=ch[0];A.d=ch[1];return true}
export function drive(c,dt,P,all,vmax,goal){const A=c.ai;A.s+=c.v*dt;while(A.s>=A.e.len){const r=A.s-A.e.len;if(!next(c,goal)){A.s=A.e.len;c.v=0;c.dead=1;return}A.s=Math.min(r,A.e.len)}
 const la=3.5+c.v*.42;let q=A.s+la<A.e.len?at(A.e,A.d,A.s+la):at(A.e,A.d,A.e.len);const p=lane({e:A.e},q);let ta=Math.atan2(p[0]-c.x,p[1]-c.z),da=Math.atan2(Math.sin(ta-c.a),Math.cos(ta-c.a));const dist=Math.hypot(p[0]-c.x,p[1]-c.z);if(dist<1.2)da=0;
 let tv=Math.min(vmax,Math.max(2.6,vmax*(1-Math.min(.8,Math.abs(da)*1.15))));if(A.e.len-A.s<9&&A.e.len>14)tv=Math.min(tv,goal?9:5.5);
 // obstacle devant
 const s=Math.sin(c.a),k=Math.cos(c.a);let bl=0;const ob=(x,z,r)=>{const dx=x-c.x,dz=z-c.z,f=dx*s+dz*k,l=Math.abs(dx*k-dz*s);if(f>0&&f<5.5+c.v*.9+r&&l<1.25+r*.5){bl=1;tv=Math.min(tv,Math.max(0,(f-5-r)*1.1))}};
 if(A.ign>0)A.ign-=dt;else{for(const o of all)if(o!=c&&Math.abs(o.x-c.x)<22&&Math.abs(o.z-c.z)<22&&!(goal&&o==P.car)){const h=Math.cos(o.a-c.a);if(h>-.4||o.ai==null)ob(o.x,o.z,1.2)}if(!P.car&&!goal)ob(P.x,P.z,.4)}
 if(bl&&c.v<.4){A.block+=dt;if(A.block>5){A.ign=2.5;A.block=0;if(!goal&&Math.hypot(P.x-c.x,P.z-c.z)<25)c.honk=1}}else A.block=Math.max(0,A.block-dt);
 c.v+=Math.max(-13*dt,Math.min((goal?9:3.6)*dt,tv-c.v));c.st+=(Math.max(-.9,Math.min(.9,-da*1.6))-c.st)*Math.min(1,dt*6);c.a+=Math.max(-1,Math.min(1,da*2.6))*Math.min(1.9,c.v*.42)*dt;c.x+=Math.sin(c.a)*c.v*dt;c.z+=Math.cos(c.a)*c.v*dt;
 const lp=lane({e:A.e},at(A.e,A.d,A.s));const ex=lp[0]-c.x,ez=lp[1]-c.z,er=Math.hypot(ex,ez);if(er>4.5){c.x+=ex*dt*1.6;c.z+=ez*dt*1.6}place(c)}

// ---------- voitures garées
export const parked=[];
export function mkParked(){let id=0;for(const r of W.roads){if(r.foot||/autor|Bret|Rond|empierr/.test(r.nat)||r.w<4.4||r.imp<5)continue;const c=[0];const l=r.l;for(let i=1;i<l.length;i++)c.push(c[i-1]+Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]));const len=c[c.length-1],e={l,c,len};for(let s=11;s<len-11;s+=6.2){const h=rnd(++id);if(h>.17)continue;const q=at(e,1,s);const sd=(id>>3)%2?1:-1,o=(r.w/2+.55)*sd;const x=q[0]-q[3]*o,z=q[1]+q[2]*o;if((W.segs.get(HK(x,z))||[]).some(g=>segD(g,x,z)<1.5)||(W.trees.get(HK(x,z))||[]).some(t=>Math.hypot(t[0]-x,t[1]-z)<1.9))continue;const nr=nearRoad(x,z,7,1);if(nr&&nr.d<nr.r.w/2+.3)continue;if(Math.abs(x)>HX-20||Math.abs(z)>HY-20)continue;let r2=rnd(id+.5)*TOTW,ty='clio';for(const k in SPEC){r2-=SPEC[k].w;if(r2<0){ty=k;break}}parked.push({x,z,a:Math.atan2(q[2],q[3])+(sd<0&&!0?Math.PI:0),ty,col:tir(ty,rnd(id+.7)),c:null,gone:0})}}}
export function streamParked(P){for(const p of parked){if(p.gone)continue;const d=Math.abs(p.x-P.x)+Math.abs(p.z-P.z);if(d<200&&!p.c){p.c=mkCar(p.ty,p.x,p.z,p.a,p.col);p.c.pk=p;return}if(d>270&&p.c&&p.c!=P.car){rmCar(p.c);p.c=null}}}

// ---------- piétons
export const peds=[];const pk=a=>a[Math.random()*a.length|0];
// visages chargés un par un pour ne pas bloquer le jeu, puis tirés au sort sans doublon proche
let nv=3;const suite=[...RUE].sort(()=>Math.random()-.5);const dispo=()=>{const l=suite.slice(0,nv);if(nv<suite.length&&l.every(n=>charge(n).ok))nv++;const pris=peds.map(p=>p.h.n),li=l.filter(n=>!pris.includes(n));return li.length?li:l};
export function spawnPed(P,r0=35,r1=120){const e=spot(P,r0,r1);if(!e||/autor|Bret/.test(e.r.nat))return;const h=human({n:pk(dispo()),h:.96+Math.random()*.08});const cy=!e.one&&e.r.imp<=5&&Math.random()<.16&&peds.filter(p=>p.velo).length<3;const sd=cy||Math.random()<.5?1:-1,d=Math.random()<.5?1:-1,s=Math.random()*e.len;W.scene.add(h.g);const q=at(e,d,s),o=(e.r.w/2+(cy?-.75:1))*sd;if(cy){h.pose='velo';h.bike=velo();h.g.add(h.bike)}else if(Math.random()<.12)h.pose=Math.random()<.5?'tel':'ecran';const p={velo:cy,h,e,d,s,sd,x:q[0]-q[3]*o,z:q[1]+q[2]*o,a:0,v:cy?4.2+Math.random()*1.4:1.1+Math.random()*.5,down:0,flee:0};peds.push(p);return p}
export const rmPed=p=>{W.scene.remove(p.h.g);oubli(p.h);peds.splice(peds.indexOf(p),1)};
export function walk(p,dt,P,hitCb){const g=p.h.g;if(p.down>0){p.down-=dt;const t=Math.min(1,p.down>2.6?(3.2-p.down)*3:p.down*1.4);p.x+=(p.kx||0)*dt;p.z+=(p.kz||0)*dt;p.kx*=.93;p.kz*=.93;g.position.set(p.x,hAt(p.x,p.z)+.12*t+(p.down>2.6?.4:0),p.z);g.rotation.set(-1.45*t,p.a,0,'YXZ');anim(p.h,0,dt,0,0,t);if(p.down<=0){g.rotation.set(0,p.a,0);p.flee=6}return}
 if(p.fixe&&p.flee>0){p.fixe=0;p.h.pose=0}const sp=p.fixe?0:p.velo?(p.flee>0?6.4:p.v):p.flee>0?4.6:p.v;p.flee-=dt;p.s+=sp*dt;if(p.s>p.e.len){const n=net.nodes[p.d>0?p.e.b:p.e.a];const o=net.edges.filter(e=>(e.a==(p.d>0?p.e.b:p.e.a)||e.b==(p.d>0?p.e.b:p.e.a))&&!/autor|Bret/.test(e.r.nat));const nid=p.d>0?p.e.b:p.e.a;const e=o[Math.random()*o.length|0]||p.e;const nd=e.a==nid?1:-1;if(nd!=p.d||1){p.d=nd}p.e=e;p.s=0}
 const q=at(p.e,p.d,p.s);const o=(p.e.r.w/2+(p.velo?-.75:1))*p.sd;const tx=q[0]-q[3]*o,tz=q[1]+q[2]*o;const dx=tx-p.x,dz=tz-p.z,D=Math.hypot(dx,dz);const st=Math.min(D,(sp+Math.max(0,D-1)*.8)*dt);if(D>.02&&!p.fixe){p.x+=dx/D*st;p.z+=dz/D*st;const ta=Math.atan2(dx,dz);p.a+=Math.atan2(Math.sin(ta-p.a),Math.cos(ta-p.a))*Math.min(1,dt*7)}
 const c=P.car;if(c&&Math.abs(c.v)>2.5){const X=p.x-c.x,Z=p.z-c.z,d=Math.hypot(X,Z);const f=X*Math.sin(c.a)+Z*Math.cos(c.a),l=Math.abs(X*Math.cos(c.a)-Z*Math.sin(c.a));if(d<14&&f*Math.sign(c.v)>0&&l<2.2)p.flee=3;if(Math.abs(f)<c.s.L/2+.25&&l<c.s.Wd/2+.25){p.down=3.2;p.kx=Math.sin(c.a)*c.v*.55;p.kz=Math.cos(c.a)*c.v*.55;hitCb(p)}}
 if((p.ty=(p.ty||0)-dt)<0){p.ty=.12;p.gy=pied(p.x,p.z)}p.y=p.y==null?p.gy:p.y+(p.gy-p.y)*Math.min(1,dt*12);g.position.set(p.x,p.y,p.z);g.rotation.y=p.a;if(p.velo){p.h.pd=((p.h.pd||0)+dt*sp/4.6)%1;p.h.bike.tourne(dt*sp)}anim(p.h,p.velo?0:sp,dt,0,Math.hypot(p.x-P.x,p.z-P.z))}
// petits groupes qui discutent devant les commerces et aux abribus
export function groupe(P,r0=25,r1=85){const L=[...W.shops.map(s=>[s.x+s.nx*.5,s.z+s.nz*.5,s.nx,s.nz]),...W.bus.map(b=>[b[0],b[1],0,1])].filter(l=>{const d=Math.hypot(l[0]-P.x,l[1]-P.z);return d>r0&&d<r1&&!peds.some(p=>p.fixe&&Math.hypot(p.x-l[0],p.z-l[1])<9)});if(!L.length)return;const l=pk(L),n=nearRoad(l[0],l[1],40,1),e=n&&net.edges.find(e=>e.r==n.r&&e.ok);if(!e)return;const k=Math.random()<.3?1:Math.random()<.75?2:3,a0=Math.random()*6.28;const ox=l[0]-l[3]*2.2,oz=l[1]+l[2]*2.2;const vu=[];for(let i=0;i<k;i++){const a=a0+i/k*6.28,x=ox+Math.sin(a)*(k>1?.52:0),z=oz+Math.cos(a)*(k>1?.52:0);const nl=dispo().filter(n=>!vu.includes(n));if(!nl.length)break;const nn=pk(nl);vu.push(nn);const h=human({n:nn,h:.96+Math.random()*.08});h.pose=k==1?pk(['tel','ecran']):'parle';W.scene.add(h.g);peds.push({h,e,d:1,s:Math.random()*e.len,sd:Math.random()<.5?1:-1,x,z,a:a+Math.PI,v:1.2,down:0,flee:0,fixe:1})}}
