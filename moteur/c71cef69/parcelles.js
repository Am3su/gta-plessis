// Limites de parcelle côté rue : murets, grilles, portails, portillons, boîtes aux lettres et coffrets, là où le relevé ne montre rien.
// Chaque maison garde toujours la même clôture ; elle s'accorde à la façade (meulière et fer forgé, crépi et aluminium, grillage et haie…)
import * as T from 'three';
import {W,hAt,rnd,col,tileOf,nearRoad,dansBati,mur as murPres,HX,HY} from './monde.js';
import {MON} from './monuments.js';
import {sansCloture} from './place.js';
const pilE=.15,VERT=col(38,66,50),NOIR=col(30,32,35),BLC=col(238,238,234),ANT=col(58,63,69),TAUPE=col(120,112,102),BET=col(182,180,173),TUI=col(150,84,62);
// images des grilles : dessinées en clair, teintées ensuite par la couleur du sommet
export function grilles(g,w,k,e){
 const F=(x,y,a,b,v=1)=>{const c=236*v|0;g.fillStyle=`rgb(${c},${c},${c})`;g.fillRect(x,y,a,b)},T_=(x,y,a,b)=>{F(x,y,a,b);if(a>b){g.fillStyle='rgba(255,255,255,.6)';g.fillRect(x,y,a,b*.25);g.fillStyle='rgba(0,0,0,.45)';g.fillRect(x,y+b*.7,a,b*.3)}else{g.fillStyle='rgba(255,255,255,.55)';g.fillRect(x+a*.15,y,a*.25,b);g.fillStyle='rgba(0,0,0,.45)';g.fillRect(x+a*.7,y,a*.3,b)}},rond=(x,y,r,l)=>{g.strokeStyle='rgb(232,232,232)';g.lineWidth=l;g.beginPath();g.arc(x,y,r,0,7);g.stroke()},lance=(x,y,l)=>{g.fillStyle='rgb(236,236,236)';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l,y+l*1.5,x+l*.35,y+l*2.6);g.lineTo(x-l*.35,y+l*2.6);g.quadraticCurveTo(x-l,y+l*1.5,x,y);g.fill();g.fillRect(x-l*.75,y+l*2.6,l*1.5,l*.45)},vol=(x,y,r,s)=>{g.strokeStyle='rgb(232,232,232)';g.lineWidth=5;g.beginPath();for(let i=0;i<=26;i++){const t=i/26,a=-Math.PI/2+s*t*7.6,q=r*(1-.78*t);g[i?'lineTo':'moveTo'](x+Math.cos(a)*q*s,y+Math.sin(a)*q)}g.stroke()};
 // 8 : fer forgé, 4 m : barreaux à fer de lance, frise d'anneaux, poteaux
 {const y=k(8);for(let i=0;i<36;i++){const x=(i+.5)*w/36;T_(x-3.5,y+16,7,e-16);lance(x,y,5.5)}for(const Y of[30,52,e-16])T_(0,y+Y,w,7);for(let i=0;i<36;i++)rond((i+1)*w/36,y+45,6.5,3.4);for(let i=0;i<3;i++)T_(i*w/2-8,y+8,16,e-8)}
 // 9 : portail à deux vantaux, bas en tôle, haut à barreaux, dessus cintré
 {const y=k(9);for(let v=0;v<2;v++){const x0=v*w/2+8,L=w/2-16,H=t=>y+6+30*(v?t:1-t);T_(x0,H(0),18,y+e-H(0));T_(x0+L-18,H(1),18,y+e-H(1));for(let i=1;i<13;i++){const t=i/13,x=x0+L*t,h=H(t);T_(x-4,h+10,8,e*.60-(h-y));lance(x,h-6,6)}g.strokeStyle='rgb(236,236,236)';g.lineWidth=9;g.beginPath();g.moveTo(x0,H(0)+20);g.lineTo(x0+L,H(1)+20);g.stroke();T_(x0,y+e*.60,L,10);F(x0,y+e*.62,L,e*.36,.86);for(let i=0;i<3;i++){g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=3;g.strokeRect(x0+26+i*(L-40)/3,y+e*.67,(L-40)/3-14,e*.25);g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=2;g.strokeRect(x0+29+i*(L-40)/3,y+e*.67+3,(L-40)/3-14,e*.25)}T_(x0,y+e-9,L,9);vol(x0+L*.5,y+e*.42,22,1);vol(x0+L*.5,y+e*.42,22,-1)}g.fillStyle='#3a3d40';g.fillRect(w/2-44,y+e*.52,30,9);g.fillRect(w/2-24,y+e*.46,9,34)}
 // 10 : portillon d'un mètre
 {const y=k(10),c=w/4;for(let q=0;q<4;q++){const x0=q*c+10,L=c-20;T_(x0,y+4,16,e-4);T_(x0+L-16,y+4,16,e-4);for(let i=1;i<7;i++){const x=x0+L*i/7;T_(x-5,y+18,10,e*.58);lance(x,y+2,6)}T_(x0,y+26,L,9);T_(x0,y+e*.60,L,10);F(x0,y+e*.62,L,e*.36,.86);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=3;g.strokeRect(x0+30,y+e*.67,L-60,e*.25);T_(x0,y+e-9,L,9);g.fillStyle='#3a3d40';g.fillRect(x0+L-46,y+e*.52,30,8)}}
 // 12 : barreaux droits clairs, 4 m
 {const y=k(12);for(let i=0;i<30;i++){const x=(i+.5)*w/30;T_(x-5,y,10,e)}for(const Y of[26,e-24])T_(0,y+Y,w,11);for(let i=0;i<3;i++)T_(i*w/2-9,y+4,18,e-4)}
 // 11 : lames composites brossées entre poteaux d'aluminium
 {const y=k(11);for(let i=0;i<11;i++){const v=.82+.16*rnd(i*3.3);F(0,y+i*e/11,w,e/11-1.5,v);for(let j=0;j<60;j++){g.fillStyle=`rgba(${j%2?0:255},${j%2?0:255},${j%2?0:255},.05)`;g.fillRect(rnd(i*61+j)*w,y+i*e/11+rnd(j+i)*e/11,60+140*rnd(j),1.2)}g.fillStyle='rgba(0,0,0,.6)';g.fillRect(0,y+(i+1)*e/11-2,w,2)}for(let i=0;i<3;i++)F(i*w/2-9,y,18,e,.36)}
}
// styles : [muret, matière du muret, rangée de grille, haut, couleurs de grille, haie derrière, rangée du portail]
const ST={
 alu:[.55,0,0,1.55,[null],0,5],barreaux:[.60,0,1,1.60,[null],0,9],forge:[.72,1,8,1.62,[NOIR,VERT,NOIR,BLC],.35,9],grillage:[.28,0,2,1.45,[null],.42,5],haie:[.14,0,-1,.14,[null],.42,9],plein:[1.72,0,-1,1.72,[null],0,5],bois:[.50,0,3,1.65,[null],0,5],pvc:[.50,0,4,1.45,[null],0,5],lames:[.22,0,11,1.80,[TAUPE,ANT,col(128,96,70)],0,5]};
const choix=(e,r)=>e.pierre?'forge':r<.20?'alu':r<.33?'barreaux':r<.43?'forge':r<.60?'grillage':r<.72?'haie':r<.80?'plein':r<.87?'bois':r<.93?'pvc':'lames';
// clôtures reconnues sur les prises de vues
export function relevees(S,{pan,mur,reg}){const CR=col(236,217,194),CR2=col(238,230,212),BLA=col(232,234,234),W1=col(255,255,255);return(st,a,b,fi)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dy=(b[1]-a[1])/L;if(L<.5)return;const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,n=nearRoad(mx,-my,14,1);let sx=dy,sy=-dx;if(n&&(n.x-mx)*sx+(-n.z-my)*sy<0){sx=-sx;sy=-sy}// (sx, sy) : vers la rue
  const t0=S[tileOf(mx,my)],P=u=>[a[0]+dx*u,a[1]+dy*u],h=p=>hAt(p[0],-p[1]),par=(pas,f)=>{const N=Math.max(1,Math.round(L/pas));for(let i=0;i<N;i++){const p=P(L*i/N),q=P(L*(i+1)/N);f(p,q,h(p),h(q),L/N,S[tileOf(p[0],p[1])],i)}};
  const pil=(p,H,c,w=.17)=>{const t=S[tileOf(p[0],p[1])],y=h(p);t.m.bloc(p[0],y-.3,-p[1],dx,-dy,w,w,H+.3,c,.2,.2);t.m.bloc(p[0],y+H,-p[1],dx,-dy,w+.06,w+.06,.05,BET,.2,.2);t.m.bloc(p[0],y+H+.05,-p[1],dx,-dy,w+.01,w+.01,.06,BET,.2,.2)},rang=(H,c,pas)=>{const N=Math.max(1,Math.round(L/pas));for(let i=0;i<=N;i++)pil(P(L*i/N),H,c)};
  // face orientée vers la rue, en bandes horizontales
  const bande=(g,p,q,b0,b1,y0,y1,o0,o1,c,nyv=0,uv=null)=>{const o=g.v(p[0]+sx*o0,b0+y0,-(p[1]+sy*o0),sx,nyv,-sy,c,...(uv?[0,y0*uv]:[.2,.2]));g.v(q[0]+sx*o0,b1+y0,-(q[1]+sy*o0),sx,nyv,-sy,c,...(uv?[Math.hypot(q[0]-p[0],q[1]-p[1])*uv,y0*uv]:[.2,.2]));g.v(q[0]+sx*o1,b1+y1,-(q[1]+sy*o1),sx,nyv,-sy,c,...(uv?[Math.hypot(q[0]-p[0],q[1]-p[1])*uv,y1*uv]:[.2,.2]));g.v(p[0]+sx*o1,b0+y1,-(p[1]+sy*o1),sx,nyv,-sy,c,...(uv?[0,y1*uv]:[.2,.2]));g.q(o,o+1,o+2,o+3)};
  let H=1.6;
  if(st=='palissade'){H=2.1;par(2.4,(p,q,b0,b1,l,t)=>{const g=t.m;for(let k=0;k<7;k++){const y=.02+k*.297,C=k%3==1?col(226,229,230):BLA;bande(g,p,q,b0,b1,y,y+.205,.03,.03,C);bande(g,p,q,b0,b1,y+.205,y+.235,.03,-.005,C,.8);bande(g,p,q,b0,b1,y+.235,y+.268,-.005,-.005,col(196,200,202));bande(g,p,q,b0,b1,y+.268,y+.297,-.005,.03,C,-.8)}g.bloc((p[0]+q[0])/2,(b0+b1)/2+H-.02,-(p[1]+q[1])/2,dx,-dy,l/2+.01,.045,.05,BLA,.2,.2);g.bloc((p[0]+q[0])/2-sx*.05,(b0+b1)/2,-((p[1]+q[1])/2-sy*.05),dx,-dy,l/2,.012,H,col(208,210,210),.2,.2);g.bloc(p[0]-sx*.12,b0-.2,-(p[1]-sy*.12),dx,-dy,.05,.05,H+.2,col(150,154,156),.2,.2)})}
  else if(st=='brique'){H=1.95;par(3,(p,q,b0,b1,l,t)=>{for(const s of[1,-1]){const e=.10*s,o=t.bq.v(p[0]+sx*e,b0-.3,-(p[1]+sy*e),sx*s,0,-sy*s,W1,0,-.25);t.bq.v(q[0]+sx*e,b1-.3,-(q[1]+sy*e),sx*s,0,-sy*s,W1,l/1.2,-.25);t.bq.v(q[0]+sx*e,b1+H,-(q[1]+sy*e),sx*s,0,-sy*s,W1,l/1.2,H/1.2);t.bq.v(p[0]+sx*e,b0+H,-(p[1]+sy*e),sx*s,0,-sy*s,W1,0,H/1.2);t.bq.q(o,o+1,o+2,o+3)}t.m.bloc((p[0]+q[0])/2,(b0+b1)/2+H,-(p[1]+q[1])/2,dx,-dy,l/2+.01,.15,.055,col(196,150,130),.2,.2)})}
  else if(st=='brique2'){H=2.0;par(3,(p,q,b0,b1,l,t)=>{mur(t.q,p,q,dx,dy,b0,b1,.72,W1,.13,t.m);mur(t.m,p,q,dx,dy,b0,b1,H,CR2,.09)});rang(H+.02,col(176,112,84),3.4)}
  else if(st=='beton'){H=2.15;const C=col(176,173,166);par(2,(p,q,b0,b1,l,t)=>{const g=t.m,X=(p[0]+q[0])/2,Y=(p[1]+q[1])/2,b=(b0+b1)/2;for(let k=0;k<4;k++)g.bloc(X,b+.02+k*.52,-Y,dx,-dy,l/2-.07,.03,.505,C.clone().multiplyScalar(.90+.18*rnd(X+k*3)),.2,.2);g.bloc(p[0],b0-.3,-p[1],dx,-dy,.08,.075,H+.34,C,.2,.2);g.bloc(X,b+H-.03,-Y,dx,-dy,l/2,.075,.05,C,.2,.2)})}
  else if(st=='tyrol'){H=2.0;par(3,(p,q,b0,b1,l,t)=>{mur(t.m,p,q,dx,dy,b0,b1,H,col(166,154,140),.10);bande(t.m,p,q,b0,b1,-.2,.40,.14,.14,CR2);bande(t.m,p,q,b0,b1,.40,.43,.14,.10,CR2,.9)})}
  else if(st=='creme'){H=1.0;par(3,(p,q,b0,b1,l,t)=>{mur(t.m,p,q,dx,dy,b0,b1,.92,CR2,.10);t.h.push([p,q,1.75,.45*(-dy*sx+dx*sy>0?-1:1)])});rang(1.25,CR2,7);H=1.7}
  else if(st=='lames'){par(2.6,(p,q,b0,b1,l,t)=>{mur(t.m,p,q,dx,dy,b0,b1,.55,CR,.10);pan(t.g,p,q,b0,b1,.62,1.62,0,l,W1)});rang(1.72,CR,5.2)}
  else{const V=st=='cremevert',B=st=='cremeblanc',C=V?col(28,92,66):B?col(236,237,236):col(44,48,54),oc=rnd(Math.floor(mx/30)*3.1+Math.floor(my/30)*7.7);par(2.5,(p,q,b0,b1,l,t)=>{mur(t.m,p,q,dx,dy,b0,b1,.62,CR,.11);pan(t.g,p,q,b0,b1,.68,1.62,12,l,C);if(oc<.42)pan(t.g,[p[0]-sx*.05,p[1]-sy*.05],[q[0]-sx*.05,q[1]-sy*.05],b0,b1,.74,1.50,4,l,V?col(26,86,70):col(38,44,48));else if(oc<.85)t.h.push([p,q,1.75,.50*(-dy*sx+dx*sy>0?-1:1)])});rang(1.72,CR,7.5)}
  reg(a[0],-a[1],b[0],-b[1],H)}}
export function parcelles(M,S,{pan,mur,reg,A2,RL}){
 // ce que le relevé montre déjà : clôtures, haies et murs
 const deja=[],oc=new Set(),cl=(x,y)=>Math.floor(x/1.5)*8192+Math.floor(y/1.5),occ=(x,y,r=1)=>{for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)if(oc.has(cl(x+i*1.5,y+j*1.5)))return true;return false};
 for(const[a,b,c,d]of A2){const L=Math.hypot(c-a,d-b),n=Math.ceil(L);for(let i=0;i<=n;i++)oc.add(cl(a+(c-a)*i/n,b+(d-b)*i/n))}
 for(const A of[M.hh,M.hw])for(let i=0;i<A.length;i+=6)for(let a=0;a<A[i+2];a++)for(let b=0;b<A[i+3];b++)oc.add(cl(-HX+(A[i]+a+.5)*1.5,-HY+(A[i+1]+b+.5)*1.5));
 for(const A of[M.ml||[],M.hl||[]])for(let i=0;i<A.length;i+=6){const L=Math.hypot(A[i+2]-A[i],A[i+3]-A[i+1])/10,n=Math.ceil(L);for(let k=0;k<=n;k++)oc.add(cl((A[i]+(A[i+2]-A[i])*k/n)/10,(A[i+1]+(A[i+3]-A[i+1])*k/n)/10))}
 const boutique=(x,z)=>(W.sites||[]).some(s=>s&&Math.abs(s[0]-x)<9&&Math.abs(s[1]-z)<9);let nb=0;
 // le terrain derrière le trottoir : libre, avec une maison en vis-à-vis
 const maison=(X,Z,rx,rz,R)=>{if(Math.abs(X)>HX-12||Math.abs(Z)>HY-12||sansCloture(X,Z)||dansBati(X,Z)||murPres(X,Z,.55)||occ(X,-Z)||boutique(X,Z))return null;const n=nearRoad(X,Z,8,1);if(n&&n.d<n.r.w/2+(n.r==R?1.72:2.1))return null;if(W.bois&&W.bois(X,-Z)>100)return null;
  for(let q=1.1;q<17;q+=.7){const x=X+rx*q,z=Z+rz*q,e=dansBati(x,z);if(e){if(q<1.8||MON[e.bi]||e.area<44||e.eave>15.5||e.area>5200||(M.b[e.bi][4]&&M.b[e.bi][4]!=4))return null;return[e,q]}if(q>2){const m=nearRoad(x,z,5,1);if(m&&m.r!=R&&m.d<m.r.w/2+1.5)return null}}return null};
 for(const R of W.roads){if(R.foot||/empierr|autor|Bretelle/.test(R.nat)||!R.bt)continue;const l=R.l,s0=[0];for(let i=1;i<l.length;i++)s0.push(s0[i-1]+Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]));
  const en=s=>{let i=1;while(i<l.length-1&&s0[i]<s)i++;const D=s0[i]-s0[i-1]||1,f=(s-s0[i-1])/D,a=l[i-1],b=l[i];return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,(b[0]-a[0])/D,(b[1]-a[1])/D]};
  [[-1,R.bt[0]],[1,R.bt[1]]].forEach(([sd,B])=>{for(let k=0;k<(B||[]).length;k+=2){const a=B[k]/10+.6,b=B[k+1]/10-.6;if(b-a<4)continue;const n=Math.ceil((b-a)/.75);let run=null;const fin=()=>{if(run&&run.P.length>6)trace(run);run=null};
    for(let i=0;i<=n;i++){const[x,z,dx,dz]=en(a+(b-a)*i/n),rx=-dz*sd,rz=dx*sd,o=R.w/2+2.02,X=x+rx*o,Z=z+rz*o,m=maison(X,Z,rx,rz,R);
     if(!m){// un trou entre deux maisons reste clos s'il est court
      if(run){run.t=(run.t||0)+1;const lib=!(sansCloture(X,Z)||dansBati(X,Z)||murPres(X,Z,.55)||occ(X,-Z)||boutique(X,Z))&&!(()=>{const q=nearRoad(X,Z,8,1);return q&&q.d<q.r.w/2+(q.r==R?1.72:2.1)})();if(!lib||run.t>5)fin();else run.P.push([X,-Z,rx,-rz,9])}continue}
     if(run&&run.e!=m[0]){const p=run.P[run.P.length-1];if(run.P.length>6){trace(run);run={e:m[0],P:[p]}}else run=null}
     if(!run)run={e:m[0],P:[]};run.t=0;run.P.push([X,-Z,rx,-rz,m[1]])}
    fin()}});}
 function trace({e,P,t}){if(t)P=P.slice(0,P.length-t);if(P.length<7)return;nb++;const bi=e.bi,r=rnd(bi*1.37+.21),st=ST[choix(e,r)],[hm,me,row,H,CG,hd,rp]=st,c=e.mc||col(230,224,212),cg0=CG[rnd(bi+.77)*CG.length|0],cg=cg0||col(255,255,255),cp=row==8||row==1?(row==1?[ANT,NOIR,VERT,BLC][rnd(bi+.5)*4|0]:cg):[ANT,ANT,col(240,241,240),col(47,84,62),col(128,96,70),col(150,155,160)][rnd(bi+.5)*6|0];
  // abscisses le long de la limite
  const s=[0];for(let i=1;i<P.length;i++)s.push(s[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const L=s[s.length-1];if(L<4.6)return;if(e.area>340||e.eave>7.9){if(e.eave<4.5)return;const k=rnd(bi*2.3+.9),sr=k<.55?'cremenoir':k<.80?'cremevert':'cremeblanc';// résidence : un seul portillon, au milieu
   let u=0;const c=L*.5;for(const[a,b]of L>9?[[0,c-.75],[c+.75,L]]:[[0,L]]){const N=Math.max(1,Math.ceil((b-a)/12));for(let i=0;i<N;i++){const q=(v)=>{let i=1;while(i<P.length-1&&s[i]<v)i++;const D=s[i]-s[i-1]||1,f=Math.max(0,Math.min(1,(v-s[i-1])/D));return[P[i-1][0]+(P[i][0]-P[i-1][0])*f,P[i-1][1]+(P[i][1]-P[i-1][1])*f]};RL(sr,q(a+(b-a)*i/N),q(a+(b-a)*(i+1)/N),u++)}}return}
  const at=u=>{let i=1;while(i<P.length-1&&s[i]<u)i++;const D=s[i]-s[i-1]||1,f=Math.max(0,Math.min(1,(u-s[i-1])/D)),a=P[i-1],b=P[i];return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2],a[3],Math.min(a[4],b[4])]};
  const g=rnd(bi+.13)<.5,W1=3.0,Wp=1.02,pil=.30,ou=[];// ouvertures : portail de voiture puis portillon
  {let u=g?.55:L-.55-W1;const gros=L>7.2;if(gros){ou.push([u,u+W1,rp]);const v=g?u+W1+pil:u-pil-Wp;if(v>.3&&v+Wp<L-.3)ou.push([v,v+Wp,10])}else ou.push([g?.5:L-.5-Wp,g?.5+Wp:L-.5,10])}ou.sort((a,b)=>a[0]-b[0]);
  const parts=[];let u=0;for(const o of ou){if(o[0]-u>.12)parts.push([u,o[0],0]);parts.push(o);u=o[1]}if(L-u>.12)parts.push([u,L,0]);
  const T0=q=>S[tileOf(q[0],q[1])],pierre=me&&e.pierre,Mm=t=>pierre?t.q:t.m,cm=pierre?col(255,255,255):c,Hp=Math.min(1.75,H)<1?1.35:H;
  const pilier=(q,dx,dy)=>{const t=Mm(T0(q)),h=hAt(q[0],-q[1]);t.bloc(q[0],h-.3,-q[1],dx,-dy,pil/2,pil/2,Hp+.42,cm,pierre?undefined:.2,pierre?undefined:.2);const m=T0(q).m;m.bloc(q[0],h+Hp+.12,-q[1],dx,-dy,pil/2+.045,pil/2+.045,.055,BET,.2,.2);m.bloc(q[0],h+Hp+.175,-q[1],dx,-dy,pil/2+.012,pil/2+.012,.05,BET,.2,.2)};
  // bouts libres : un pilier, comme de chaque côté du portail
  if(parts.length&&st!=ST.haie){const f=parts[0],l=parts[parts.length-1];for(const[k,u,v]of[[f,f[0]+.15,f[0]+.6],[l,l[1]-.15,l[1]-.6]])if(!k[2]&&k[1]-k[0]>.7){const q=at(u),o=at(v),d=Math.hypot(o[0]-q[0],o[1]-q[1])||1;if(!murPres(q[0],-q[1],.3))pilier(q,(o[0]-q[0])/d,(o[1]-q[1])/d)}}
  for(const[a,b,gate]of parts){const N=gate?1:Math.max(1,Math.ceil((b-a)/3.2));for(let i=0;i<N;i++){const p=at(a+(b-a)*i/N),q=at(a+(b-a)*(i+1)/N),l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l<.08)continue;const dx=(q[0]-p[0])/l,dy=(q[1]-p[1])/l,b0=hAt(p[0],-p[1]),b1=hAt(q[0],-q[1]),t=T0(p);
    if(gate){const h=Math.min(1.72,Math.max(1.25,H));pan(t.g,p,q,b0,b1,.07,h,gate,l,cp);const e0=[p[0]-dx*pil/2,p[1]-dy*pil/2],e1=[q[0]+dx*pil/2,q[1]+dy*pil/2];pilier(e0,dx,dy);pilier(e1,dx,dy);
     // allée de la rue à la maison
     const mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,nx=p[2],ny=p[3];allee(t,mx,my,nx,ny,(l/2)*(gate==10?.92:1),gate==10,bi);
     if(gate==10){boite(t,e1,dx,dy,p[2],p[3],bi,Hp)}reg(p[0],-p[1],q[0],-q[1],h);continue}
    mur(Mm(t),p,q,dx,dy,b0,b1,hm,cm,hm>1?.10:.11,pierre?t.m:0);if(row>=0)pan(t.g,p,q,b0,b1,hm+.06,H,row,l,cg);
    if(hm>1)tuiles(t.d2,p,q,dx,dy,b0,b1,hm);
    if(hd)t.h.push([p,q,Math.max(H,1.35)+.35*rnd(bi+.4),(hd+.05)*(-dy*p[2]+dx*p[3]>0?1:-1)]);reg(p[0],-p[1],q[0],-q[1],Math.max(H,hd?1.3:0))}}
  // retours entre voisins : grillage ou haie jusqu'à l'alignement de la maison
  for(const[E,sg]of[[P[0],1],[P[P.length-1],-1]]){const D=Math.min(7,(E[4]>8.9?6:E[4])-.4);if(D<1.4||rnd(bi*2.1+sg)<.25)continue;let ok=0;for(let q=.4;q<=D;q+=.4){const X=E[0]+E[2]*q,Y=E[1]+E[3]*q;if(dansBati(X,-Y)||murPres(X,-Y,.4)||occ(X,Y)&&q>1.6||(()=>{const n=nearRoad(X,-Y,5,1);return n&&n.d<n.r.w/2+1.7})())break;ok=q}if(ok<1.2)continue;const p=[E[0],E[1]],q=[E[0]+E[2]*ok,E[1]+E[3]*ok],b0=hAt(p[0],-p[1]),b1=hAt(q[0],-q[1]),t=T0(p);if(tour(p,q))continue;mur(t.m,p,q,E[2],E[3],b0,b1,.18,BET,.07,0);pan(t.g,p,q,b0,b1,.22,1.35,2,ok,col(255,255,255));for(const w of[p,q])t.d2.bloc(w[0],hAt(w[0],-w[1])-.2,-w[1],E[2],-E[3],.025,.025,1.62,col(44,78,56));reg(p[0],-p[1],q[0],-q[1],1.35);marque(p,q)}
 }
 function marque(p,q){deja.push([(p[0]+q[0])/2,(p[1]+q[1])/2])}function tour(p,q){const x=(p[0]+q[0])/2,y=(p[1]+q[1])/2;return deja.some(d=>Math.abs(d[0]-x)<1.6&&Math.abs(d[1]-y)<1.6)}
 // allée : dalles ou gravillon, posée au ras du terrain, arrêtée au pied du mur
 function allee(t,x,y,nx,ny,lw,pieton,k){let D=0;for(let q=.3;q<16;q+=.35){if([-1,0,1].some(s=>dansBati(x+nx*q-ny*s*lw,-(y+ny*q+nx*s*lw))))break;D=q}if(D<1||D>15.4)return;const G=t.a,kd=rnd(k+(pieton?.3:.6))<.5?0:1,c=kd?col(206,200,188):[col(214,206,192),col(188,184,178),col(210,184,160)][rnd(k+.9)*3|0],n=Math.ceil(D/1.6);let p=null;for(let i=0;i<=n;i++){const q=-.1+(D+.35)*i/n,o=[];for(const s of[-1,1]){const X=x+nx*q-ny*s*lw,Y=y+ny*q+nx*s*lw;o.push(G.v(X,hAt(X,-Y)+.035,-Y,0,1,0,c,s*lw/1.2,q/1.2+k%7))}if(p)G.q(p[0],o[0],o[1],p[1]);p=o}}
 // boîte aux lettres normalisée, encastrée côté rue ; coffret du compteur au pied
 function boite(t,q,dx,dy,nx,ny,k,H){const h=hAt(q[0],-q[1]),d=t.d2,C=[col(44,74,56),col(236,236,232),col(56,60,66),col(120,44,40),col(196,176,140)][rnd(k+.31)*5|0],fx=q[0]-nx*(pilE+.055),fy=q[1]-ny*(pilE+.055);const B=(a,z,w,p,e,c,o=0)=>d.bloc(fx+dx*a-nx*o,h+z,-(fy+dy*a-ny*o),dx,-dy,w/2,p/2,e,c);B(0,1.02,.30,.11,.30,C);B(0,1.02+.215,.22,.008,.030,col(20,21,23),.056);B(0,1.05,.11,.006,.035,col(236,234,226),.056);B(.11,1.12,.016,.010,.016,col(190,160,80),.056);
  if(rnd(k+.57)<.62){const a=.55+.2*rnd(k),X=q[0]+dx*a,Y=q[1]+dy*a;if(!dansBati(X,-Y)&&H>1){d.bloc(X-nx*.16,h-.1,-(Y-ny*.16),dx,-dy,.21,.09,.78,col(206,196,172));d.bloc(X-nx*.252,h+.06,-(Y-ny*.252),dx,-dy,.185,.006,.56,col(214,205,183));d.bloc(X-nx*.262+dx*.14,h+.34,-(Y-ny*.262+dy*.14),dx,-dy,.012,.006,.03,col(60,60,60))}}}
 // couronnement de tuiles des murs pleins
 function tuiles(d,p,q,dx,dy,b0,b1,h){for(const s of[-1,1]){const w=.20,o=d.v(p[0]+dy*s*w,b0+h+.02,-(p[1]-dx*s*w),dy*s*.45,.9,dx*s*.45,TUI,.5,.5);d.v(q[0]+dy*s*w,b1+h+.02,-(q[1]-dx*s*w),dy*s*.45,.9,dx*s*.45,TUI,.5,.5);d.v(q[0],b1+h+.14,-q[1],dy*s*.45,.9,dx*s*.45,TUI,.5,.5);d.v(p[0],b0+h+.14,-p[1],dy*s*.45,.9,dx*s*.45,TUI,.5,.5);d.q(o,o+1,o+2,o+3)}}
 W.nbParcelles=nb}
