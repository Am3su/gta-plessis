// Le cœur du village modelé d'après les photos de rue : église Saint-Nicolas, hôtel de ville, place pavée, tilleuls en boule, lanternes, drapeaux, calvaire
import * as T from 'three';
import {Mate} from './rendu.js';
import {W,Z0,hAt,rnd,col,canvas,tileOf,nearRoad,ajoute,inP,pied,libre,HK} from './monde.js';
import {OUV} from './facades.js';
import {img,tx} from './matieres.js';
import {Pan as Pan3} from './bati.js';
export const MON={4949:eglise,6069:mairie};
// repère local : origine, axe u, axe v (à gauche de u) ; tout se construit en (u, v, hauteur)
function repere(ox,oy,ux,uy,base){const vx=-uy,vy=ux;return{at:(u,v)=>[ox+ux*u+vx*v,oy+uy*u+vy*v],ux,uy,vx,vy,base}}
function outils(R,t){const{at,ux,uy,vx,vy,base}=R;
 // pan de mur de A à B (vu de l'extérieur, A à gauche), avec ses ouvertures
 const mur=(A,B,y0,y1,C,o={})=>{const p=at(...A),q=at(...B),L=Math.hypot(q[0]-p[0],q[1]-p[1]),dx=(q[0]-p[0])/L,dy=(q[1]-p[1])/L,nx=dy,ny=-dx,H=o.H||y1,g=t.m,pa=o.pa||0;
  const quad=(x0,x1,a,b,la=0,O=null,ti=0,al=0,b2=b)=>{let cx=1,cy=1,ex=0,ey=0;if(O){const r=OUV[la];cx=(O[2]-O[0])/(r[2]-r[0]);cy=(O[3]-O[1])/(r[3]-r[1]);ex=O[0]-r[0]*cx;ey=O[1]-r[1]*cy}const w=[-1-la,Math.min(32000,H*100|0),pa,ti+32*al],f=[ex,ey,cx,cy],v=(x,y)=>g.v(p[0]+dx*x,base+y,-(p[1]+dy*x),nx,-ny,C,(x-ex)/cx,(y-ey)/cy,w,f);const i=v(x0,a),j=v(x1,a),k=v(x1,b2),l=v(x0,b);g.q(i,j,k,l)};
  const F=(o.f||[]).slice().sort((a,b)=>a[0]-b[0]);if(!F.length){o.pic?(quad(0,L/2,y0,y1,0,null,0,0,o.pic),quad(L/2,L,y0,o.pic,0,null,0,0,y1)):quad(0,L,y0,y1);return}
  // chaque ouverture [centre, bas, largeur, hauteur, dessin, teinte] occupe sa travée
  const cols=[...new Set(F.map(f=>f[0]))];cols.forEach((c,i)=>{const a=i?(cols[i-1]+c)/2:0,b=i<cols.length-1?(c+cols[i+1])/2:L,l=F.filter(f=>f[0]==c).sort((a,b)=>a[1]-b[1]);let y=y0;l.forEach((f,k)=>{const h=k<l.length-1?(f[1]+f[3]+l[k+1][1])/2:y1;quad(a,b,y,h,f[4],[f[0]-f[2]/2,f[1],f[0]+f[2]/2,f[1]+f[3]],f[5]||0,(i*37+k*11)%1000);y=h})})};
 const bloc=(u,v,y,a,b,h,C)=>{const p=at(u,v);t.d.bloc(p[0],base+y,-p[1],ux,-uy,a,b,h,C)};
 const pan=(l,C,cT=-1,ech=2.4)=>{// facette libre (points u,v,y) ; cT ≥ 0 : matière de toiture
  const P=l.map(([u,v,y])=>{const a=at(u,v);return new T.Vector3(a[0],base+y,-a[1])}),n=new T.Vector3().crossVectors(P[1].clone().sub(P[0]),P[2].clone().sub(P[0])).normalize();const rv=n.y<-.02;if(rv)n.negate();const G=cT>=0?t.t:t.d;const e=P[1].clone().sub(P[0]).normalize(),f=new T.Vector3().crossVectors(n,e);const i=P.map(p=>{const d=p.clone().sub(P[0]);return G.v(p.x,p.y,p.z,n.x,n.y,n.z,C,cT>=0?cT*256+d.dot(e)/ech:.5,cT>=0?d.dot(f)/ech:.5)});for(let k=1;k<i.length-1;k++)rv?G.i.push(i[0],i[k+1],i[k]):G.i.push(i[0],i[k],i[k+1])};
 return{mur,bloc,pan}}
// ---------- église Saint-Nicolas : nef à cinq baies, clocher carré à flèche d'ardoise, bas-côté et sacristie
function eglise(em,t){const base=hAt(112,152)-.15,R=repere(103.85,-148.8,.896,-.443,base),{mur,bloc,pan}=outils(R,t);const B=col(248,244,234),TU=col(150,98,76),AR=col(86,94,106),PI=col(222,212,192),E=6.7,F=10.3;
 const ba=(u,s=3.0)=>[u,s,1.4,2.9,13];
 mur([0,-3.3],[11.2,-3.3],-1.5,E,B,{f:[ba(2.9),ba(6.6),ba(10.0)].map(f=>f)});mur([15.6,-3.3],[21.3,-3.3],-1.5,E,B,{f:[ba(1.9)]});
 mur([21.3,-3.3],[21.3,3.7],-1.5,E,B,{f:[[3.5,3.4,1.5,3.0,13]]});mur([0,3.7],[0,-3.3],-1.5,E,B,{f:[[3.5,.05,1.7,3.0,13]]});
 // pignons
 for(const[u,s]of[[0,-1],[21.3,1]]){const a=[u,-3.3,E],b=[u,3.7,E],c=[u,.2,F];const P=s<0?[b,a,c]:[a,b,c];const q=P.map(p=>R.at(p[0],p[1]));const w=[-1,1000,0,0],f=[0,0,1,1],n=[R.ux*s,-R.uy*s];const i=P.map((p,k)=>t.m.v(q[k][0],base+p[2],-q[k][1],n[0],n[1],B,p[1],p[2],w,f));t.m.i.push(...i)}
 mur([21.3,3.7],[0,3.7],-1.5,E,B,{f:[[3.0,3.2,1.2,2.4,13],[17.5,3.2,1.2,2.4,13]]});
 pan([[-.35,-3.75,E-.32],[21.65,-3.75,E-.32],[21.65,.2,F+.05],[-.35,.2,F+.05]],TU,0);pan([[21.65,4.15,E-.32],[-.35,4.15,E-.32],[-.35,.2,F+.05],[21.65,.2,F+.05]],TU,0);bloc(10.65,.2,F-.02,11,.10,.14,TU);bloc(10.6,-3.55,E-.42,10.9,.1,.12,PI);bloc(10.6,3.95,E-.42,10.9,.1,.12,PI);
 // contreforts à larmier
 for(const[u,v,s]of[[.5,-3.3,-1],[4.75,-3.3,-1],[8.4,-3.3,-1],[20.8,-3.3,-1],[.5,3.7,1],[4.6,3.7,1]]){bloc(u,v+s*.35,-1.2,.34,.40,5.9,B);pan(s<0?[[u-.38,v-.85,4.6],[u+.38,v-.85,4.6],[u+.38,v,5.7],[u-.38,v,5.7]]:[[u+.38,v+.85,4.6],[u-.38,v+.85,4.6],[u-.38,v,5.7],[u+.38,v,5.7]],PI)}
 // bas-côté nord et sacristie
 mur([16,7.7],[8,7.7],-1.5,4.1,B,{f:[[2,1.8,.9,1.5,13],[6,1.8,.9,1.5,13]]});mur([8,7.7],[8,3.7],-1.5,4.1,B);pan([[16.2,8.05,3.95],[7.7,8.05,3.95],[7.7,3.7,6.1],[16.2,3.7,6.1]],TU,0);
 mur([21.6,3.7],[21.6,12.4],-1.5,4.9,B,{f:[[2.4,1.5,1.0,1.7,13],[6.2,1.5,1.0,1.7,13]]});mur([16.4,12.4],[16.4,3.7],-1.5,4.9,B,{f:[[2.2,.05,1.1,2.4,4,7]]});mur([21.6,12.4],[16.4,12.4],-1.5,4.9,B,{pic:7.3,H:9});pan([[21.95,3.6,4.75],[21.95,12.7,4.75],[19,12.7,7.4],[19,3.6,7.4]],TU,0);pan([[16.05,12.7,4.75],[16.05,3.6,4.75],[19,3.6,7.4],[19,12.7,7.4]],TU,0);
 // clocher
 const u0=11.2,u1=15.6,v0=-3.7,v1=.7,H=13.6,m=(u0+u1)/2,n=(v0+v1)/2,L=4.4,lo=[[1.55,9.3,.62,2.7,13],[2.85,9.3,.62,2.7,13]];mur([u0,v0],[u1,v0],-1.5,6.7,B,{f:[[2.2,3.0,1.5,2.9,13]],H:H});mur([u0,v0],[u1,v0],6.7,H,B,{f:lo});
 const face=(A,Bp)=>mur(A,Bp,E+.4,H,B,{f:lo,H:H+.3});mur([u1,v0],[u1,v1],-1.5,H,B,{f:lo});mur([u1,v1],[u0,v1],E,H,B,{f:lo});mur([u0,v1],[u0,v0],E-1,H,B,{f:lo});
 for(const s of[-.65,.65]){for(const[a,b,x,y]of[[m+s,v0-.02,.31,.05]])for(let k=0;k<8;k++)bloc(a,b+.06,9.45+k*.27,x-.07,y,.045,AR);const q=OUV[13]}
 // abat-son de la face sud : deux baies jumelles, appuis et corniches
 for(const s of[-.65,.65]){bloc(m+s,v0-.04,9.15,.42,.10,.12,PI)}for(const[y,o,h]of[[6.6,.10,.16],[8.7,.10,.14],[12.4,.10,.16],[13.35,.26,.26]])bloc(m,n,y,L/2+o,L/2+o,h,PI);
 for(const[a,b]of[[u0,v0],[u1,v0]]){for(const[du,dv]of[[0,-.45]]){bloc(a+(a<m?.30:-.30),b+dv+.05,-1.2,.32,.42,8.6,B);const x=a+(a<m?.30:-.30);pan([[x-.36,b-.86,7.3],[x+.36,b-.86,7.3],[x+.36,b,8.7],[x-.36,b,8.7]],PI)}}
 // flèche : base carrée évasée, puis pyramide octogonale
 const h0=H,r0=2.72,r1=1.98,h1=H+2.7,top=H+10.6;const car=(r,y)=>[[m-r,n-r,y],[m+r,n-r,y],[m+r,n+r,y],[m-r,n+r,y]],oc=(r,y)=>Array.from({length:8},(_,k)=>{const a=(k+.5)/8*6.2832-Math.PI*.75-.3927*0;return[m+Math.cos(a)*r,n+Math.sin(a)*r,y]});const c0=car(r0,h0+.05),o1=oc(r1,h1);
 for(let k=0;k<4;k++){const a=c0[k],b=c0[(k+1)%4],o=o1[(k*2)%8],q=o1[(k*2+1)%8],z=o1[(k*2+2)%8];pan([a,b,q,o],AR,2,1.6);pan([b,z,q],AR,2,1.6)}
 for(let k=0;k<8;k++)pan([o1[k],o1[(k+1)%8],[m,n,top]],AR,2,1.6);bloc(m,n,top-.25,.05,.05,1.9,AR);bloc(m,n,top+.95,.42,.05,.09,AR);bloc(m,n,top-.05,.12,.12,.2,col(196,160,70));
 // quatre lucarnes à cadran d'horloge
 for(const[du,dv]of[[0,-1],[1,0],[0,1],[-1,0]]){const cu=m+du*2.25,cv=n+dv*2.25,a=du?.35:.95,b=du?.95:.35;bloc(cu,cv,h0+.1,a,b,1.75,B);const k=(x,y,z)=>du?[cu+du*(z),cv+x,y]:[cu+x,cv+dv*(z),y];pan([k(-1.05,h0+1.85,.45),k(0,h0+2.75,.45),k(0,h0+2.75,-1.3),k(-1.05,h0+1.85,-1.3)],AR,2,1.6);pan([k(1.05,h0+1.85,.45),k(0,h0+2.75,.45),k(0,h0+2.75,-1.3),k(1.05,h0+1.85,-1.3)],AR,2,1.6);pan([k(-.95,h0+1.85,.36),k(.95,h0+1.85,.36),k(0,h0+2.7,.36)],B);
  const P=[],K=col(250,248,240);for(const[r,C,z]of[[.70,col(40,42,46),.37],[.63,K,.385]]){const l=[];for(let j=0;j<20;j++){const g=j/20*6.2832;l.push(k(Math.cos(g)*r,h0+1.05+Math.sin(g)*r,z))}pan(l,C)}pan([k(-.02,h0+1.05,.40),k(.02,h0+1.05,.40),k(.02,h0+1.55,.40),k(-.02,h0+1.55,.40)],col(20,20,24));pan([k(0,h0+1.02,.40),k(.34,h0+1.14,.40),k(.33,h0+1.19,.40),k(0,h0+1.08,.40)],col(20,20,24))}
 W.clocher=R.at(m,n)}
// ---------- hôtel de ville : ancien bâtiment de pierre à comble d'ardoise, liaison vitrée et aile contemporaine blanche
function mairie(em,t){const base=hAt(80,198)-.1,R=repere(78.6,-191.9,.827,-.562,base),{mur,bloc,pan}=outils(R,t);const P=col(236,227,206),PI=col(243,237,222),AR=col(104,112,122),ZN=col(196,202,206);// v < 0 : vers l'intérieur
 const L=10.15,D=11,H=8.9,ar=u=>[u,.75,1.3,3.0,13],fe=u=>[u,5.3,1.2,2.4,24];const loc=([x,y])=>{const dx=x-78.6,dy=y+191.9;return[dx*R.ux+dy*R.uy,dx*R.vx+dy*R.vy]};
 // repère : la façade sur la place va de (L,0) à (0,0) vue de l'extérieur
 mur([L,0],[0,0],-1.5,H,P,{pa:0,f:[1.9,5.07,8.25].flatMap(u=>[ar(u),fe(u)])});mur([L,-D],[L,0],-1.5,H,P,{f:[2.4,5.6,8.8].flatMap(u=>[ar(u),fe(u)])});mur([0,0],[0,-D],-1.5,H,P,{f:[2.4,5.6,8.8].flatMap(u=>[ar(u),fe(u)])});mur([0,-D],[L,-D],-1.5,H,P,{f:[1.9,5.07,8.25].flatMap(u=>[ar(u),fe(u)])});
 const cu=L/2,cv=-D/2;for(const[y,o,h,C]of[[.0,.10,.55,PI],[4.1,.12,.22,PI],[4.45,.07,.14,PI],[H-.55,.14,.24,PI],[H-.28,.36,.28,PI]])bloc(cu,cv,y,L/2+o,D/2+o,h,C);
 // chaînes d'angle à refends et balustres des appuis
 for(const[a,b]of[[0,0],[L,0],[0,-D],[L,-D]])for(let k=0;k<17;k++){const w=k%2?.42:.30;bloc(a+(a?-w+.06:w-.06),b+(b?w-.06:-w+.06),.6+k*.47,w,w,.42,PI)}
 for(const u of[1.9,5.07,8.25]){const x=L-u;bloc(x,.07,4.95,.85,.12,.10,PI);bloc(x,.10,4.62,.8,.08,.10,PI);for(let k=-3;k<=3;k++)bloc(x+k*.2,.10,4.7,.045,.045,.26,PI)}
 // comble à la Mansart, terrasson de zinc et lanternon
 const q=(o,y)=>[[-o,-D-o,y],[L+o,-D-o,y],[L+o,o,y],[-o,o,y]],a=q(.25,H),b=q(-1.35,H+3.3),c=q(-3.6,H+4.1);for(let k=0;k<4;k++){pan([a[k],a[(k+1)%4],b[(k+1)%4],b[k]],AR,2,1.8);pan([b[k],b[(k+1)%4],c[(k+1)%4],c[k]],ZN)}pan(c,ZN);bloc(cu,cv,H+3.22,L/2-1.25,D/2-1.25,.16,ZN);
 bloc(cu,cv,H+4.1,.55,.55,1.25,AR);for(let k=0;k<4;k++){const s=[[-.75,-.75],[.75,-.75],[.75,.75],[-.75,.75]],e=s[k],f=s[(k+1)%4];pan([[cu+e[0],cv+e[1],H+5.35],[cu+f[0],cv+f[1],H+5.35],[cu,cv,H+6.7]],AR,2,1)}bloc(cu,cv,H+6.5,.03,.03,1.3,AR);
 for(const u of[L/2]){bloc(u,-.75,H,.85,.8,1.9,PI);const A=R.at(u,.06);pan([[u-1,.12,H+1.9],[u+1,.12,H+1.9],[u,.12,H+2.6]],PI);pan([[u-1.05,.15,H+1.88],[u,.15,H+2.65],[u,-1.6,H+2.65],[u-1.05,-1.6,H+1.88]],AR,2,1.5);pan([[u+1.05,.15,H+1.88],[u,.15,H+2.65],[u,-1.6,H+2.65],[u+1.05,-1.6,H+1.88]],AR,2,1.5);mur([u+.85,.06],[u-.85,.06],H+.05,H+1.88,PI,{f:[[.85,H+.25,.95,1.45,24]],H:H+5})}
 for(const u of[.9,L-.9])bloc(u,-D/2,H+2.0,.35,.55,3.2,P);
 // appuis à balustres de la façade d'entrée, perron et rampe
 for(const v of[-2.2,-5.4,-8.6]){bloc(L+.07,v,4.95,.12,.85,.10,PI);bloc(L+.10,v,4.62,.08,.8,.10,PI);for(let k=-3;k<=3;k++)bloc(L+.10,v+k*.2,4.7,.045,.045,.26,PI)}
 for(let k=0;k<5;k++)bloc(L+.5+k*.15,-2.2,-.6,.55+k*.16,1.5+k*.12,1.35-k*.16,col(206,200,188));
 // liaison vitrée en retrait et auvent noir
 const V=col(60,66,72),N0=col(38,42,46),a0=loc([84.3,-201.4]),a1=loc([89.6,-205.0]),w=Math.hypot(a1[0]-a0[0],a1[1]-a0[1]);mur(a1,[L,a0[1]],-1.5,6.3,V,{f:[w*.27,w*.76].flatMap(u=>[[u,.35,w*.44,2.7,9,8],[u,3.45,w*.44,2.6,25,8]])});bloc(L+w/2,a0[1]-4,6.3,w/2+.1,4.1,.18,V);bloc(L+w/2-.3,a0[1]+1.0,3.12,w/2+.6,1.5,.16,N0);for(const u of[L+.5,L+w-.3])bloc(u,a0[1]+2.3,-.5,.05,.05,3.7,N0);
 // aile blanche contemporaine le long de l'allée
 const Bl=col(246,246,243),wall=(p,q,h,o,C=Bl)=>mur(loc(p),loc(q),-1.5,h,C,{H:9,...o}),W1=[92.5,-208],W0=[88.4,-205.2],W2=[77.3,-230.5],W3=[73.1,-227.7],hb=7.3;
 wall(W1,W0,hb,{f:[[2.4,.55,3.4,1.9,25,8]]});{const f=[],n=27.1;for(let k=0;k<6;k++){const x=1.9+k*3.05;f.push([x,.15,2.5,2.7,9,8]);f.push([x,3.8,2.75,2.5,25,8])}f.push([23.4,.5,4.6,1.7,25,8]);wall(W2,W1,hb,{f})}wall(W3,W2,hb,{f:[[2.4,.9,2,1.5,25,8]]});wall(W0,W3,hb,{f:Array.from({length:6},(_,k)=>[2.4+k*4,3.9,2.2,1.6,25,8])});pan([W0,W1,W2,W3].map(p=>[...loc(p),hb]),col(172,172,170),3,2.2);
 {const a=loc(W2),b=loc(W1),dx=(b[0]-a[0])/27.1,dy=(b[1]-a[1])/27.1;for(const y of[3.05,6.75]){const p=R.at(a[0]+dx*9.8+dy*.35,a[1]+dy*9.8-dx*.35),d=[R.ux*dx+R.vx*dy,R.uy*dx+R.vy*dy];t.d.bloc(p[0],base+y,-p[1],d[0],-d[1],9.9,.5,.34,Bl)}}
 // corps arrière à toit plat et aile à comble brisé brun
 const BA=col(238,232,218);const pol=(l,h,o)=>{const Q=l.map(loc);for(let k=0;k<Q.length;k++){const a=Q[k],b=Q[(k+1)%Q.length],n=Math.hypot(b[0]-a[0],b[1]-a[1]);const c=Math.floor(n/3.1),f=[];for(let i=0;i<c;i++)f.push([(i+.5)*n/c,1,1.4,1.5,21]);if(h>5)for(let i=0;i<c;i++)f.push([(i+.5)*n/c,3.9,1.4,1.5,21]);mur(a,b,-1.5,h,BA,{f,H:h+2})}return Q};
 {const Q=pol([[82.4,-204.4],[80.8,-206.7],[78,-210.7],[74.6,-210.6],[67.5,-221.1],[73.4,-227.4],[88.3,-205.4]],6.2);pan([Q[0],Q[1],Q[2],Q[6]].map(q=>[...q,6.2]),col(168,168,166),3,2.2);pan([Q[2],Q[3],Q[4],Q[5],Q[6]].map(q=>[...q,6.2]),col(168,168,166),3,2.2)}
 {const l=[[66.9,-191.7],[61.5,-199.5],[71.9,-206.8],[77.2,-199]],Q=pol(l,3.4),c=[(Q[0][0]+Q[2][0])/2,(Q[0][1]+Q[2][1])/2],BR=col(112,74,62),I=Q.map(q=>[c[0]+(q[0]-c[0])*.86,c[1]+(q[1]-c[1])*.80]);for(let k=0;k<4;k++){const b=(k+1)%4;pan([[...Q[k],3.35],[...Q[b],3.35],[...I[b],6.3],[...I[k],6.3]],BR,0,1.9)}pan(I.map(q=>[...q,6.3]),col(150,150,150),3,2.2)}
 // enseigne
 const A=W0,B=W1,l=Math.hypot(B[0]-A[0],B[1]-A[1]),nx=-(B[1]-A[1])/l,ny=(B[0]-A[0])/l;const te=canvas(1024,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#5c6066';g.font='600 92px "Archivo Narrow",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('HOTEL DE VILLE',w/2,h/2+4)});const e=new T.Mesh(new T.PlaneGeometry(4.0,.5),new T.MeshBasicMaterial({map:te,transparent:true,polygonOffset:true,polygonOffsetFactor:-2}));const s=[(A[0]+B[0])/2,(A[1]+B[1])/2];e.position.set(s[0]+nx*.03,base+6.0,-(s[1]+ny*.03));e.rotation.y=Math.atan2(nx,-ny);W.group.add(e)}
// ---------- place : pavés, pelouse ovale, tilleuls taillés en boule, lanternes, mâts, calvaire
const PAVES=[[[84.5,-153.4],[94.3,-160],[114.3,-174.5],[117.5,-171.5],[121.8,-162.2],[120.6,-161],[103,-152.6],[102.2,-152],[105.6,-145.4],[97.5,-138.5],[94,-144.5]],[[81.5,-163.5],[90,-167.5],[106.5,-179.5],[94.6,-197.5],[93,-207.5],[83.6,-202],[77.2,-198.5],[66.9,-191.5],[71,-183.5],[77.8,-173]]];
export const OVALE=[93.2,-194.2,.59,.80,7.6,2.7];
export const surPaves=(x,z)=>PAVES.some(P=>inP(x,-z,P))&&!surOvale(x,z);
export const surOvale=(x,z)=>{const[a,b,c,s,p,q]=OVALE,dx=x-a,dy=-z-b,u=(dx*c+dy*s)/p,v=(-dx*s+dy*c)/q;return u*u+v*v<1};
const coupe=(P,a,b,c)=>{const o=[];for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],d=a*p[0]+b*p[1]-c,e=a*q[0]+b*q[1]-c;if(d>=0)o.push(p);if((d>=0)!=(e>=0)){const t=d/(d-e);o.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}}return o};
// revêtement posé sur le relief : le polygone est découpé selon les mailles du terrain
export function nappe(P,mat,dy,ech,R=1){const pos=[],uv=[],ix=[];let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of P){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}const G=4;for(let i=Math.floor(x0/G);i<=x1/G;i++)for(let j=Math.floor(y0/G);j<=y1/G;j++)for(const s of[0,1]){let C=[[i*G,j*G],[i*G+G,j*G],[i*G+G,j*G+G],[i*G,j*G+G]];C=s?[C[0],C[2],C[3]]:[C[0],C[1],C[2]];
  // Sutherland-Hodgman : le triangle de maille est convexe, le polygone quelconque
  let Q=P;for(let k=0;k<3&&Q.length;k++){const a=C[k],b=C[(k+1)%3];Q=coupe(Q,-(b[1]-a[1]),b[0]-a[0],-(b[1]-a[1])*a[0]+(b[0]-a[0])*a[1])}if(Q.length<3)continue;let t;try{t=T.ShapeUtils.triangulateShape(Q.map(p=>new T.Vector2(...p)),[])}catch(e){continue}const o=pos.length/3;for(const p of Q){pos.push(p[0],hAt(p[0],-p[1])+dy,-p[1]);uv.push(p[0]/ech,p[1]/ech)}for(const f of t){const[a,b,c]=f.map(k=>Q[k]);((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))>0?ix.push(o+f[0],o+f[1],o+f[2]):ix.push(o+f[0],o+f[2],o+f[1])}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,mat);m.receiveShadow=true;m.matrixAutoUpdate=false;return m}
export function pavage(petit){const f=(g,w,h,rel)=>{g.fillStyle=rel?'#3a3a3a':'#5c544c';g.fillRect(0,0,w,h);const nx=8,ny=16;for(let j=0;j<ny;j++)for(let i=-1;i<nx;i++){const x=(i+(j%2)*.5)*w/nx,y=j*h/ny,s=(i+nx)%nx+j*19,v=rnd(s*1.7);const c=rel?[150+v*60,150+v*60,150+v*60]:[116+v*30+8*rnd(s),104+v*27,93+v*24];g.fillStyle=`rgb(${c.map(q=>q|0)})`;for(const X of[x,x+w]){g.beginPath();g.roundRect(X+1.6,y+1.6,w/nx-3.2,h/ny-3.2,4);g.fill()}}for(let i=0;i<(rel?2500:9000);i++){const v=rnd(i+.4)>.5?255:0;g.fillStyle=`rgba(${v},${v},${v},${rel?.10:.075})`;g.fillRect(rnd(i)*w,rnd(i+.7)*h,2,2)}};
 const t=canvas(1024,1024,(g,w,h)=>f(g,w,h,0)),b=petit?null:canvas(1024,1024,(g,w,h)=>f(g,w,h,1));if(b)b.colorSpace=T.NoColorSpace;return new Mate({map:t,...(b?{bumpMap:b,bumpScale:2.2,roughness:.86}:{}),polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,side:T.DoubleSide})}
// ---------- Chaussée Jules-César : trottoir des commerces, places en épi droit, contre-allée, terre-plein rouge
export const BOULES=[[90.5,-156.2],[96.5,-159.6],[103,-159.5],[101.5,-164.2],[107.5,-168.4],[116.2,-164],[116.6,-169],[111.5,-166.5],[97.2,-150.5],[90.6,-196.6],[86,-169.5],[91.5,-173],[97,-177],[102,-180.5],[84,-181],[89.5,-184.5],[95.5,-187.5],[80,-187],[84.5,-191.5]];// tilleuls conduits en boule
const ESP={o:[9.8,-608.1],u:[.9073,-.4205],n:[-.4205,-.9073],L:107};
function esplanade(M,G,petit,{obj,tube}){const{o,u,n,L}=ESP,at=(s,d)=>[o[0]+u[0]*s+n[0]*d,o[1]+u[1]*s+n[1]*d],k=tileOf(60,-640),q=(a,b,c,d)=>[at(a,c),at(a,d),at(b,d),at(b,c)];
 const en=(c)=>new Mate({map:tx('bitume',1,petit?4:8),color:new T.Color(...c),polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,side:T.DoubleSide}),da=new Mate({map:tx('bitume',1,petit?4:8),color:0xd9cfc0,side:T.DoubleSide});
 ajoute(k,nappe(q(-3,L+3,0,3.4),da,.13,.9),620);ajoute(k,nappe(q(-3,L+1,3.4,8.8),en([1.25,1.22,1.18]),.035,3),620);ajoute(k,nappe(q(8,L-8,13.2,15.7),en([2.0,1.12,.86]),.05,3),620);
 for(let s=-3;s<L+3;s+=.6)for(let d=.2;d<3.4;d+=.6){const p=at(s,d);W.rel.set(Math.floor(p[0])*4096+Math.floor(-p[1]),.12)}
 // bordure du trottoir et marquage bleu des places
 const g=new Pan3(),GR=col(206,200,188),BL=col(72,122,196);for(let s=-3;s<L+3;s+=1.5){const p=at(s+.75,3.44);g.bloc(p[0],hAt(p[0],-p[1])-.12,-p[1],u[0],-u[1],.75,.09,.255,GR)}
 const li=(a,b,w)=>{const N=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.6)),l=Math.hypot(b[0]-a[0],b[1]-a[1]),px=-(b[1]-a[1])/l*w,py=(b[0]-a[0])/l*w;for(let i=0;i<N;i++){const f=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],A=f(i/N),B=f((i+1)/N);const v=(x,y)=>g.v(x,hAt(x,-y)+.052,-y,0,1,0,BL,.5,.5);const c=[v(A[0]-px,A[1]-py),v(B[0]-px,B[1]-py),v(B[0]+px,B[1]+py),v(A[0]+px,A[1]+py)];g.q(...c)}};
 W.places=W.places||[];const tr=Array.from({length:8},(_,i)=>9+13*i);for(let s=2.4;s<L-3;s+=2.5){li(at(s,3.7),at(s,8.6),.05);const c=s+1.25;if(c<L-3&&!tr.some(t=>Math.abs(t-c)<1.9)){const p=at(c,6.15);W.places.push([p[0],-p[1],Math.atan2(n[0],-n[1])])}}li(at(2.4,8.6),at(L-3,8.6),.05);
 const m=g.mesh(W.mD);m.receiveShadow=true;ajoute(k,m,420);
 // jardinières rondes au pied des arbres, bornes de pierre, globes, arbustes, panneau des commerces
 const PI=col(200,190,172);for(const t of tr)if(t<101){const p=at(t,6.0),y=hAt(p[0],-p[1]);obj(k,{t:'jardiniere',x:p[0],z:-p[1],y,h:.42,r:.95,m:1400,seuil:99},G2=>{tube(G2,p[0],y,-p[1],.98,.98,.34,PI,petit?10:22);tube(G2,p[0],y+.34,-p[1],.84,.80,.02,col(92,74,58),petit?10:22)})}
 for(let s=11;s<L-9;s+=3.1){const p=at(s,15.5);const y=hAt(p[0],-p[1])+.04;obj(k,{t:'borne',x:p[0],z:-p[1],y,h:.62,r:.17,m:240,seuil:99},G2=>{tube(G2,p[0],y,-p[1],.18,.13,.5,PI,petit?6:12);tube(G2,p[0],y+.5,-p[1],.13,.05,.09,PI,petit?6:12)})}
 for(let s=17;s<L-9;s+=22){const p=at(s,14.6),y=hAt(p[0],-p[1])+.04,Q=col(206,208,206);obj(k,{t:'lampadaire',x:p[0],z:-p[1],y,h:3.9,r:.07,m:70,seuil:8},G2=>{tube(G2,p[0],y,-p[1],.06,.045,3.5,Q);tube(G2,p[0],y+3.5,-p[1],.09,.17,.06,Q);for(let i=0;i<7;i++){const a=i/7*3.1416,b=(i+1)/7*3.1416;tube(G2,p[0],y+3.72-Math.cos(a)*.21,-p[1],Math.max(.02,Math.sin(a)*.21),Math.max(.02,Math.sin(b)*.21),(Math.cos(a)-Math.cos(b))*.21,col(248,244,232),petit?7:14)}})}
 for(let s=26;s<L-14;s+=24){const a=at(s,14.5),b=at(s+6.5,14.5);(W.haies=W.haies||[]).push([a,b,.75])}
 {const s=64,p=at(s,14.3),y=hAt(p[0],-p[1])+.04,D=col(52,62,66);obj(k,{t:'panneau',x:p[0],z:-p[1],y,h:2.4,hx:1.35,hz:.08,dx:u[0],dz:-u[1],m:160,seuil:7},G2=>{for(const e of[-1.25,1.25])G2.bloc(p[0]+u[0]*e,y,-p[1]-u[1]*e,u[0],-u[1],.05,.05,2.35,D);G2.bloc(p[0],y+.85,-p[1],u[0],-u[1],1.25,.035,1.45,D)});
  const te=canvas(512,300,(c,w,h)=>{c.fillStyle='#343e42';c.fillRect(0,0,w,h);c.fillStyle='#eef0ee';c.font='700 27px Arial';c.textAlign='center';c.fillText('LE PLESSIS-BOUCHARD',w/2,40);c.font='600 22px Arial';c.textAlign='left';['Fleuriste','La Poste','Pharmacie','Salons de coiffure','Boulangerie-Pâtisserie','Agences immobilières'].forEach((t,i)=>{c.fillRect(16,72+i*36,15,15);c.fillText(t,40,86+i*36)});['Supermarché','Institut de beauté','Boucherie-Charcuterie','Pressing','Banque','Laboratoire'].forEach((t,i)=>{c.fillRect(272,72+i*36,15,15);c.fillText(t,296,86+i*36)})});for(const f of[1,-1]){const e=new T.Mesh(new T.PlaneGeometry(2.44,1.4),new Mate({map:te}));e.position.set(p[0]+n[0]*.045*f,y+1.575,-(p[1]+n[1]*.045*f));e.rotation.y=Math.atan2(n[0]*f,-n[1]*f);W.group.add(e)}}}
export function place(M,G,petit,{obj,tube,mur}){esplanade(M,G,petit,{obj,tube});const mp=pavage(petit),k=tileOf(95,-175);for(const P of PAVES)ajoute(k,nappe(P,mp,.028,1.76),620);
 {const[a,b,c,s,p,q]=OVALE,E=[];for(let i=0;i<36;i++){const t=i/36*6.2832,u=Math.cos(t)*p,v=Math.sin(t)*q;E.push([a+u*c-v*s,b+u*s+v*c])}ajoute(k,nappe(E,new Mate({map:tx('herbe2',1,4),color:0xb8d08a,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,side:T.DoubleSide}),.05,2.2),420);
  const g0=E.map(([x,y])=>[x,y]);obj(k,{t:'bordure',x:a,z:-b,y:hAt(a,-b),h:.05,r:.01,m:900,seuil:99},g=>{for(let i=0;i<36;i++){const A=g0[i],B=g0[(i+1)%36],l=Math.hypot(B[0]-A[0],B[1]-A[1]);g.bloc((A[0]+B[0])/2,hAt(A[0],-A[1])-.06,-(A[1]+B[1])/2,(B[0]-A[0])/l,-(B[1]-A[1])/l,l/2+.02,.07,.17,col(196,190,178))}})}
 const ok=(x,y,r=.5)=>{const n=nearRoad(x,-y,12,1);return libre(x,-y,r)&&!(n&&n.d<n.r.w/2+.55)};
 // lanternes de style
 const NO=col(84,92,94),LU=col(250,236,204);for(const[x,y]of[[94.6,-200.3],[99.3,-168.9],[88,-157.8],[80.5,-177.5],[104.8,-182.5],[112.5,-160.2],[86.5,-187.8]].filter(b=>ok(...b,.3))){const g=pied(x,-y)-.03;obj(tileOf(x,y),{t:'lampadaire',x,z:-y,y:g,h:4.6,r:.09,m:120,seuil:11},G2=>{tube(G2,x,g,-y,.095,.07,.9,NO);tube(G2,x,g+.9,-y,.05,.038,3.6,NO);tube(G2,x,g+4.45,-y,.045,.12,.09,NO);tube(G2,x,g+4.54,-y,.11,.19,.36,LU,6);for(let i=0;i<6;i++){const a=i/6*6.2832;G2.bloc(x+Math.cos(a)*.155,g+4.54,-y+Math.sin(a)*.155,1,0,.010,.010,.36,NO)}tube(G2,x,g+4.90,-y,.235,.06,.17,NO,6);tube(G2,x,g+5.07,-y,.03,.008,.14,NO)})}
 // trois mâts et leurs drapeaux, agités par le vent (voir vie du décor)
 W.mats=[];const dr=[[[245,245,247],[60,110,170],[245,245,247]],[[0,58,140],[245,245,245],[205,30,45]],[[20,60,150],[20,60,150],[20,60,150]]];[[95.0,-196.6],[93.6,-194.6],[92.2,-192.6]].forEach(([x,y],i)=>{const g=hAt(x,-y);obj(tileOf(x,y),{t:'mat',x,z:-y,y:g,h:7,r:.06,m:90,seuil:9},G2=>{tube(G2,x,g,-y,.06,.035,7.2,col(238,238,238));tube(G2,x,g+7.2,-y,.05,.05,.08,col(200,170,80))});
  const te=canvas(192,128,(c,w,h)=>{dr[i].forEach((k,j)=>{c.fillStyle=`rgb(${k})`;c.fillRect(j*w/3,0,w/3+1,h)});if(i==2){c.fillStyle='#f5d020';for(let j=0;j<12;j++){const a=j/12*6.283;c.beginPath();c.arc(w/2+Math.cos(a)*36,h/2+Math.sin(a)*36,6,0,7);c.fill()}}if(i==0){c.fillStyle='#3c6eaa';c.font='600 20px Arial';c.textAlign='center';c.fillText('Le Plessis',w/2,h*.45)}});const go=new T.PlaneGeometry(1.8,1.2,14,4).translate(.9,0,0);const f=new T.Mesh(go,new Mate({map:te,side:T.DoubleSide}));f.position.set(x,g+6.45,-y);f.castShadow=true;f.userData.p=go.attributes.position.array.slice();G.add(f);W.mats.push(f)});
 // calvaire de pierre
 if(ok(108.6,-159.4,.6)){const x=108.6,y=-159.4,g=hAt(x,-y),PI=col(222,214,198);obj(tileOf(x,y),{t:'calvaire',x,z:-y,y:g,h:5.4,r:.45,m:2500,seuil:99},G2=>{G2.bloc(x,g-.2,-y,.9,.43,1.0,1.0,.42,PI);G2.bloc(x,g+.2,-y,.9,.43,.72,.72,.22,PI);G2.bloc(x,g+.42,-y,.9,.43,.42,.42,.95,PI);G2.bloc(x,g+1.35,-y,.9,.43,.5,.5,.12,PI);tube(G2,x,g+1.45,-y,.16,.12,2.7,PI);G2.bloc(x,g+4.1,-y,.9,.43,.20,.20,.14,PI);G2.bloc(x,g+4.24,-y,.9,.43,.07,.07,1.15,PI);G2.bloc(x,g+4.85,-y,.9,.43,.38,.07,.14,PI)})}
 // bornes le long de la chaussée
 for(const P of[[[95.5,-160.6],[114,-174]],[[91,-168.4],[105.5,-179]]]){const[a,b]=P,l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(l/2.4);for(let i=0;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n,y=a[1]+(b[1]-a[1])*i/n;if(!ok(x,y,.2))continue;const g=pied(x,-y)-.03;obj(tileOf(x,y),{t:'borne',x,z:-y,y:g,h:.8,r:.09,m:160,seuil:9},G2=>{tube(G2,x,g,-y,.085,.085,.72,col(92,98,104));tube(G2,x,g+.72,-y,.09,.06,.06,col(92,98,104))})}}}
export function drapeaux(t){for(const f of W.mats||[]){const a=f.geometry.attributes.position,b=f.userData.p,v=.55+.45*Math.sin(t*.31+f.position.x);for(let i=0;i<a.count;i++){const x=b[i*3],y=b[i*3+1],k=x/1.8;a.array[i*3]=x*(.80+.18*v);a.array[i*3+1]=y-(1-v)*k*k*.55+Math.sin(x*3-t*5)*.03*k;a.array[i*3+2]=Math.sin(x*3.4-t*(4+3*v)+y*.8)*.22*k*(.4+v)}a.needsUpdate=true;f.geometry.computeVertexNormals();f.rotation.y=-.5+.18*Math.sin(t*.13)}}
