// Chute : corps articulé soumis à la gravité. Quinze masses reliées par des os rigides, articulations bloquées dans leur sens naturel,
// frottement au sol, murs, mobilier et carrosseries ; aucun rebond, aucun mouvement joué d'avance. Le squelette suit les masses.
import * as T from 'three';
import {pied,mur} from './monde.js';
import {contact,autour,G9} from './objets.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion();
//          hanches      épaules     tête coudes  poignets genoux chevilles orteils
const NO=['upperleg01.L','upperleg01.R','upperarm01.L','upperarm01.R','head','lowerarm01.L','lowerarm01.R','wrist.L','wrist.R','lowerleg01.L','lowerleg01.R','foot.L','foot.R','orteil.L','orteil.R'];
const RA=[.122,.122,.103,.103,.105,.045,.045,.035,.035,.060,.060,.055,.055,.028,.028],IM=[13,13,14,14,5,2.6,2.6,1.6,1.6,7,7,3.6,3.6,1,1].map(m=>1/m);
const OS=[[0,1,1],[2,3,1],[0,2,.9],[1,3,.9],[0,3,.7],[1,2,.7],[4,2,.8],[4,3,.8],[2,5,1],[3,6,1],[5,7,1],[6,8,1],[0,9,1],[1,10,1],[9,11,1],[10,12,1],[11,13,1],[12,14,1]];
const RB=RA.slice();
const off=new Map([[4,[0,.085,.012]]]);
const a=V(),b=V(),c3=V(),d3=V(),f=V(),x3=V(),y3=V(),M4=new T.Matrix4(),q0=Q(),q1=Q();
function repos(m){if(m.rag)return m.rag;const P=NO.map((n,i)=>{const p=m.h(n);const o=off.get(i);if(o)p.add(V(...o));return p});const R={P,root:m.h('root'),D:OS.map(([i,j])=>P[i].distanceTo(P[j]))};R.Fp=repere(P,1);R.Fc=repere(P,0);R.hm=P[0].clone().add(P[1]).multiplyScalar(.5);R.sm=P[2].clone().add(P[3]).multiplyScalar(.5);R.pied=[11,12].map((i,k)=>P[13+k].clone().sub(P[i]));return m.rag=R}
// repère du bassin (bas=1) ou du thorax (bas=0) à partir des quatre masses du tronc
function repere(P,bas,o=Q()){x3.copy(P[bas?0:2]).sub(P[bas?1:3]).normalize();y3.copy(P[2]).add(P[3]).sub(P[0]).sub(P[1]);y3.addScaledVector(x3,-y3.dot(x3)).normalize();f.crossVectors(x3,y3);return o.setFromRotationMatrix(M4.makeBasis(x3,y3,f))}
export function saisit(h){h.g.updateWorldMatrix(true,true);return NO.map((n,i)=>{const p=V(...(off.get(i)||[0,0,0]));return h.B[n].localToWorld(p)})}
const u1=V(),u2=V(),u3=V(),u4=V(),u5=V(),u6=V(),u7=V(),u8=V(),u9=V(),q3=Q(),q4=Q(),AVB=V(0,0,1),AVJ=V(0,0,-1);
let CARS=[];export const autos=l=>{CARS=l};
export class Chute{
 // v : vitesse d'ensemble ; bas, haut : part de cette vitesse aux pieds et à la tête ; tan : bascule vers l'avant (rad/s)
 constructor(h,v,o={}){const m=h.m,R=repos(m);this.h=h;this.R=R;this.e=h.g.scale.x;this.p=(o.pts||saisit(h)).map(p=>p.clone());const y0=Math.min(...this.p.map(p=>p.y)),H=Math.max(...this.p.map(p=>p.y))-y0||1.6;this.t=0;this.cal=0;this.sol=0;this.fini=0;this.choc=o.choc;this.a=o.a??h.g.rotation.y;this.ton=o.ton??1;const D=1/120;this.D=D;
  const cx=(this.p[0].x+this.p[1].x)/2,cy=(this.p[0].y+this.p[2].y)/2,cz=(this.p[0].z+this.p[1].z)/2,l=Math.hypot(v.x,v.z)||1,ux=v.x/l,uz=v.z/l,w=o.tan||0;this.u=[ux,uz];
  this.q=this.p.map(p=>{const k=(o.bas??1)+((o.haut??1)-(o.bas??1))*(p.y-y0)/H,ry=p.y-cy,rf=(p.x-cx)*ux+(p.z-cz)*uz;return V(p.x-(v.x*k+ux*w*ry+(Math.random()-.5)*.25)*D,p.y-(v.y-w*rf+(Math.random()-.5)*.2)*D,p.z-(v.z*k+uz*w*ry+(Math.random()-.5)*.25)*D)});
  for(let i=0;i<15;i++){const p=this.p[i],g=pied(p.x,p.z)+RA[i];if(p.y<g){this.q[i].y+=g-p.y;p.y=g}}}
 lie(i,j,L,k){const p=this.p[i],q=this.p[j];a.copy(q).sub(p);const d=a.length()||1e-6,w=IM[i]+IM[j],e=(d-L)/d*k/w;p.addScaledVector(a,e*IM[i]);q.addScaledVector(a,-e*IM[j])}
 mini(i,j,L,k=.6){if(this.p[i].distanceToSquared(this.p[j])<L*L)this.lie(i,j,L,k)}
 pas(dt){if(this.fige)return;this.t+=dt;this.r=(this.r||0)+Math.min(dt,.05);let n=0;const pr=CARS.filter(c=>!c.vs?.deux&&Math.abs(c.x-this.p[0].x)<6&&Math.abs(c.z-this.p[0].z)<6);while(this.r>=this.D&&n++<7){this.r-=this.D;this.un(this.D,pr)}
  let s=0;for(let i=0;i<15;i++)s=Math.max(s,this.p[i].distanceTo(this.q[i])/this.D*(i<5?1:.45));if(s<.22||this.t>3.2)this.cal+=dt;else this.cal=0;if(this.cal>.3&&this.t>.5)this.fini=1}
 un(D,pr){const{p,q,R}=this,e=this.e,am=this.sol?Math.max(.90,Math.min(.9985,.9985-(this.t-this.sol-1)*.035)):.9985;for(let i=0;i<15;i++){const P=p[i],O=q[i],vx=(P.x-O.x)*am,vy=(P.y-O.y)*am,vz=(P.z-O.z)*am;O.copy(P);P.x+=vx;P.y+=vy-G9*D*D;P.z+=vz}
  // réflexes : les bras protègent la tête, les genoux se replient ; la tension retombe après l'impact
  {const u=this.fy=(this.fy??0)+((this.frY??0)-(this.fy??0))*.05,do_=Math.max(0,u),ve=Math.max(0,-u);RB[0]=RB[1]=.118-.016*do_+.004*ve;RB[2]=RB[3]=.088+.004*do_+.026*ve}
  const to=this.ton*(this.sol?Math.max(.12,1-(this.t-this.sol)*1.6):1);repere(p,0,q0);const fr=d3.set(0,0,1).applyQuaternion(q0).clone(),cote=V(1,0,0).applyQuaternion(q0),haut=V(0,1,0).applyQuaternion(q0);this.frY=fr.y;
  if(to>.02){for(const s of[0,1]){const c=s?-1:1;b.copy(p[4]).addScaledVector(fr,.30*e).addScaledVector(cote,c*.13*e).addScaledVector(haut,-.06*e).sub(p[7+s]);const l=b.length();if(l>.05){const g=Math.min(1,.12/l)*.030*to;p[7+s].addScaledVector(b,g);for(let i=0;i<4;i++)p[i].addScaledVector(b,-g*IM[i]/IM[7]/4)}const L=(R.D[12]+R.D[14])*e;if(p[11+s].distanceTo(p[s])>L*.86)this.lie(s,11+s,L*.86,.05*to)}
  }
  // à terre et conscient : il se tient la tête, les côtes ou le genou, replie une jambe, bouge lentement
  if(this.fini&&this.ton>0){const t=this.tg=(this.tg||0)+D,G=this.g??=[Math.random()*4|0,Math.random()<.5?0:1,Math.random()*6],m=Math.min(1,t*.8),on=G[2],s=G[1],c=s?-1:1,W=7+s,tire=(i,T,k)=>{b.copy(T).sub(p[i]);const l=b.length();if(l<.02)return;b.multiplyScalar(Math.min(1,.16/l)*k*m);p[i].add(b);q[i].addScaledVector(b,.93);const w=IM[0]/IM[i]/4;for(let j=0;j<4;j++)if(j!=i){p[j].addScaledVector(b,-w);q[j].addScaledVector(b,-w*.93)}};
   const T=G[0]==0?c3.copy(p[4]).addScaledVector(fr,.05*e).addScaledVector(cote,c*.115*e).addScaledVector(haut,.03*e):G[0]==1?c3.copy(p[0]).add(p[1]).multiplyScalar(.5).lerp(p[2+s],.42).addScaledVector(fr,.145*e).addScaledVector(cote,-c*.03*e):G[0]==2?c3.copy(p[9+s]).addScaledVector(fr,.09*e).addScaledVector(haut,.05*e):c3.copy(p[4]).addScaledVector(fr,.12*e).addScaledVector(cote,-c*.02*e);tire(W,T,.030);
   const L=(R.D[12]+R.D[14])*e;this.lie(s,11+s,L*((fr.y<-.25?.84:.62)+.07*Math.sin(t*1.1+on)),.010*m);this.lie(1-s,12-s,L*(.90+.05*Math.sin(t*.7+on)),.006*m);a.set(0,1,0);b.copy(p[4]);b.y+=(fr.y>.2?.05:.02)*(.5+.5*Math.sin(t*.9+on));tire(4,b,.020);b.copy(p[2+s]).addScaledVector(cote,.03*Math.sin(t*1.7+on));b.y+=.012*Math.sin(t*3.6);tire(2+s,b,.02)}
  const vm=this.sol?Math.max(.5,26*Math.exp(-Math.max(0,this.t-this.sol-.35)*2.6)):26,N=[];for(let k=0;k<9;k++){for(let i=0;i<OS.length;i++)this.lie(OS[i][0],OS[i][1],R.D[i]*e,OS[i][2]);
   // butées : tête, hanches, genoux et coudes
   this.mini(4,0,.80*R.P[4].distanceTo(R.P[0])*e);this.mini(4,1,.80*R.P[4].distanceTo(R.P[1])*e);this.mini(9,2,.35*e,.35);this.mini(10,3,.35*e,.35);this.mini(9,3,.33*e,.25);this.mini(10,2,.33*e,.25);this.mini(0,11,.36*e);this.mini(1,12,.36*e);this.mini(2,7,.20*e);this.mini(3,8,.20*e);this.mini(9,10,.13*e);this.mini(11,12,.11*e);this.mini(5,0,.16*e,.3);this.mini(6,1,.16*e,.3);
   if(k%3==0){repere(p,1,q1);x3.set(1,0,0).applyQuaternion(q1);f.set(0,0,1).applyQuaternion(q1);const Fx=f.x,Fy=f.y,Fz=f.z,Xx=x3.x,Xy=x3.y,Xz=x3.z;for(const s of[0,1]){const H=p[s],G=p[9+s],C=p[11+s];// le genou plie vers l'arrière seulement, la cuisse ne part pas derrière le dos
     let u=(G.x-(H.x+C.x)/2)*Fx+(G.y-(H.y+C.y)/2)*Fy+(G.z-(H.z+C.z)/2)*Fz;if(u<.012){u=.012-u;G.x+=Fx*u*.5;G.y+=Fy*u*.5;G.z+=Fz*u*.5;C.x-=Fx*u*.5;C.y-=Fy*u*.5;C.z-=Fz*u*.5;H.x-=Fx*u*.131;H.y-=Fy*u*.131;H.z-=Fz*u*.131}
     let w=(G.x-H.x)*Fx+(G.y-H.y)*Fy+(G.z-H.z)*Fz;{const k=s?-1:1;for(const[Q_,lim]of[[G,-.045],[C,-.10]]){let l=((Q_.x-H.x)*Xx+(Q_.y-H.y)*Xy+(Q_.z-H.z)*Xz)*k,g=l<lim*e?lim*e-l:l>.30*e?.30*e-l:0;if(g){g*=.25*k;Q_.x+=Xx*g*.72;Q_.y+=Xy*g*.72;Q_.z+=Xz*g*.72;{const c=Q_==G?.194:.10;for(const A of[p[0],p[1]]){A.x-=Xx*g*c;A.y-=Xy*g*c;A.z-=Xz*g*c}}}}}const m=-.20*R.D[12]*e;if(w<m){w=(m-w)*.5;G.x+=Fx*w;G.y+=Fy*w;G.z+=Fz*w;w*=.27;for(const A of[p[0],p[1]]){A.x-=Fx*w;A.y-=Fy*w;A.z-=Fz*w}}
     const S=p[2+s],E=p[5+s],W=p[7+s];let z=(E.x-(S.x+W.x)/2)*Fx+(E.y-(S.y+W.y)/2)*Fy+(E.z-(S.z+W.z)/2)*Fz;if(z>.05){z=(z-.05)*.35;E.x-=Fx*z;E.y-=Fy*z;E.z-=Fz*z;W.x+=Fx*z;W.y+=Fy*z;W.z+=Fz*z;z*=.071;S.x+=Fx*z;S.y+=Fy*z;S.z+=Fz*z}}
    // pied à l'équerre du tibia, au plus
    this.mini(13,9,.86*R.P[13].distanceTo(R.P[9])*e);this.mini(14,10,.86*R.P[14].distanceTo(R.P[10])*e);const mx=1.10;for(const[i,j]of[[13,9],[14,10]]){const L=mx*R.P[i].distanceTo(R.P[j])*e;if(p[i].distanceTo(p[j])>L)this.lie(i,j,L,.5)}}
   if(k%4==0||k==8)for(let i=0;i<15;i++){const P=p[i],g=pied(P.x,P.z)+RB[i]*e;if(P.y<g){N[i]=(N[i]||0)+g-P.y;P.y=g}}}
  for(let i=0;i<15;i++){const P=p[i],O=q[i];
   if(i<13){const r=RB[i]*e,w=mur(P.x,P.z,r+.02);if(w&&w[0]<r&&(!w[3]||P.y<w[3]+r)){const g=r-w[0];P.x+=w[1]*g;P.z+=w[2]*g;const vn=(P.x-O.x)*w[1]+(P.z-O.z)*w[2];O.x+=w[1]*vn;O.z+=w[2]*vn;O.x+=(P.x-O.x)*.10;O.z+=(P.z-O.z)*.10;this.heurte(-vn/D)}}
   if(i<5||i==9||i==10)autour(P.x,P.z,o=>{if(P.y>(o.y??0)+(o.h||1)+.05)return;const c=contact(o,P.x,P.z,RB[i]*e);if(c){P.x+=c[1]*c[0];P.z+=c[2]*c[0];const vn=(P.x-O.x)*c[1]+(P.z-O.z)*c[2];O.x+=c[1]*vn;O.z+=c[2]*vn}});
   for(const c of pr){const s=Math.sin(c.a),k=Math.cos(c.a),X=P.x-c.x,Z=P.z-c.z,F=X*s+Z*k,L=X*k-Z*s,r=RB[i]*e,hl=c.s.L/2,hw=c.s.Wd/2,ca=c.y+(F>-.36*c.s.L&&F<.12*c.s.L?(c.vs.H||1.5):F>=.12*c.s.L?.92-.22*Math.max(0,(F/hl-.4)):1.0);const ef=hl+r-Math.abs(F),el=hw+r-Math.abs(L),ey=ca+r-P.y;if(ef<=0||el<=0||ey<=0||P.y<c.y-.2)continue;const vx=s*c.v*D,vz=k*c.v*D;if(ey<.32||ey<ef&&ey<el){P.y+=ey;if(P.y-O.y>0)O.y=P.y;O.x+=(P.x-O.x-vx)*.16;O.z+=(P.z-O.z-vz)*.16;this.heurte(Math.abs(P.y-O.y)/D)}else{let nx,nz,g;if(ef<el){const t=Math.sign(F||1);nx=s*t;nz=k*t;g=ef}else{const t=Math.sign(L||1);nx=k*t;nz=-s*t;g=el}g=Math.min(g,.09);P.x+=nx*g;P.z+=nz*g;const vn=(P.x-O.x-vx)*nx+(P.z-O.z-vz)*nz;O.x+=nx*vn*.9;O.z+=nz*vn*.9;this.heurte(Math.abs(vn)/D)}}
   // sol : pas de rebond, frottement de Coulomb proportionnel à l'appui
   if(N[i]){if(!this.sol&&i<5){this.sol=this.t;this.heurte((O.y-P.y)/D+2)}if(P.y>O.y)O.y=P.y;else O.y=P.y+Math.min(.0006,O.y-P.y);const vx=P.x-O.x,vz=P.z-O.z,l=Math.hypot(vx,vz);if(l>1e-7){const k=Math.max(0,1-(.62*N[i]*1.15+(l<.0012?.0004:0))/l);O.x=P.x-vx*k;O.z=P.z-vz*k}}
   const l=P.distanceTo(O);if(l>vm*D){O.lerpVectors(P,O,vm*D/l);if(vm<6)P.lerpVectors(O,P,.6)}}}
 heurte(v){if(v>2.2&&this.t-(this.th??-9)>.28){this.th=this.t;this.choc?.(v)}}
 get x(){return(this.p[0].x+this.p[1].x)/2}get z(){return(this.p[0].z+this.p[1].z)/2}
 // vitesse d'ensemble au sol, pour les traces
 get vit(){return Math.hypot(this.p[0].x-this.q[0].x,this.p[0].z-this.q[0].z)/this.D}
 // ---------- masses vers squelette
 montre(){const h=this.h,B=h.B,R=this.R,e=this.e,g=h.g,X=this.x,Z=this.z,Y=pied(X,Z);g.position.set(X,Y,Z);g.rotation.set(0,this.a,0);const s=Math.sin(-this.a),k=Math.cos(-this.a);const L=this.l=this.l||NO.map(()=>V());for(let i=0;i<15;i++){const P=this.p[i],x=P.x-X,z=P.z-Z;L[i].set((x*k+z*s)/e,(P.y-Y)/e,(-x*s+z*k)/e)}
  const plan=(par,r0,r1,av,c0,c1,c2,o1,o2)=>{// av : sens dans lequel l'articulation plie, au repos
   const d=u1.copy(r1).sub(r0).normalize(),h=u2.crossVectors(d,av).normalize(),n=u3.crossVectors(d,h);const R0=q3.setFromRotationMatrix(M4.makeBasis(h,d,n.negate()));
   const D1=u4.copy(c1).sub(c0).normalize(),D2=u5.copy(c2).sub(c1).normalize(),H=u6.crossVectors(D1,D2),s=H.length(),P0=u7.copy(h).applyQuaternion(par);P0.addScaledVector(D1,-P0.dot(D1));const pl=P0.length();P0.divideScalar(pl||1);const w=Math.min(1,Math.max(0,(s-.10)/.35))*(H.dot(P0)<-.55*s?.0:1);H.divideScalar(s||1).multiplyScalar(w).addScaledVector(P0,(1-w)+.12);H.addScaledVector(D1,-H.dot(D1)).normalize();
   const base=(D,Q_)=>{u8.copy(H).addScaledVector(D,-H.dot(D)).normalize();return Q_.setFromRotationMatrix(M4.makeBasis(u8,D,u9.crossVectors(u8,D)))};const i0=q4.copy(R0).invert();base(D1,o1).multiply(i0);return R0};
  const inv=(q)=>q1.copy(q).invert();const Rp=repere(L,1,Q()).multiply(inv(R.Fp)),Rc=repere(L,0,Q()).multiply(inv(R.Fc));B.root.quaternion.copy(Rp);a.copy(R.root).sub(R.hm).applyQuaternion(Rp);b.copy(L[0]).add(L[1]).multiplyScalar(.5);B.root.position.copy(b).add(a);
  const rel=Rp.clone().invert().multiply(Rc),t3=Q().slerp(rel,1/3);for(const n of['spine03','spine02','spine01'])B[n].quaternion.copy(t3);
  // tête
  const al=(par,r0,r1,c0,c1,o)=>{a.copy(r1).sub(r0).applyQuaternion(par).normalize();b.copy(c1).sub(c0).normalize();return o.setFromUnitVectors(a,b).multiply(par)};const sm=c3.copy(L[2]).add(L[3]).multiplyScalar(.5);const Rh=al(Rc,R.sm,R.P[4],sm,L[4],Q()),dh=Rc.clone().invert().multiply(Rh),de=Q().slerp(dh,.5);B.neck01.quaternion.copy(de);B.head.quaternion.copy(de);
  for(const s of[0,1]){const S=s?'.R':'.L';B['clavicle'+S].quaternion.identity();const U=Q();plan(Rc,R.P[2+s],R.P[5+s],AVB,L[2+s],L[5+s],L[7+s],U);B['upperarm01'+S].quaternion.copy(Rc).invert().multiply(U);const W=al(U,R.P[5+s],R.P[7+s],L[5+s],L[7+s],Q());B['lowerarm01'+S].quaternion.copy(U).invert().multiply(W);B['wrist'+S].quaternion.slerp(q0.identity(),.2);
   const C=Q();plan(Rp,R.P[s],R.P[9+s],AVJ,L[s],L[9+s],L[11+s],C);B['upperleg01'+S].quaternion.copy(Rp).invert().multiply(C);const G=al(C,R.P[9+s],R.P[11+s],L[9+s],L[11+s],Q());B['lowerleg01'+S].quaternion.copy(C).invert().multiply(G);const F=al(G,R.P[11+s],R.P[13+s],L[11+s],L[13+s],Q());B['foot'+S].quaternion.copy(G).invert().multiply(F);B['orteil'+S].quaternion.slerp(q0.identity(),.2)}
  h.L.forEach((o,i)=>{if(/^f\d/.test(o.name||''))o.quaternion.slerp(q0.identity(),.1)})}
 // direction de la tête au sol et face tournée vers le ciel ou vers le bitume
 cap(){const x=(this.p[2].x+this.p[3].x)/2-this.x,z=(this.p[2].z+this.p[3].z)/2-this.z;repere(this.p,1,q0);f.set(0,0,1).applyQuaternion(q0);return{a:Math.atan2(x,z),dos:f.y>0}}}
