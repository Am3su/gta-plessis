// Contourner au lieu de traverser : chaque véhicule calcule la place qu'il occupera sur les prochains mètres (rectangle orienté),
// choisit l'écart qui passe, attend celui d'en face, recule s'il n'a pas la place de braquer. Commun aux voitures et au bus.
// (un deux-roues debout occupe aussi la largeur de son guidon)
export const gab=b=>b.vs.deux?[b.tombe?.75:b.s.L/2,b.tombe?.62:Math.min(.42,Math.max(.26,b.s.Wd/2))]:[b.s.L/2,b.s.Wd/2];
// recouvrement de deux rectangles : profondeur la plus faible, 0 s'ils sont séparés ; m : marge
export function recouvre(x,z,s,k,L,W,b,m=0){const X=b.x-x,Z=b.z-z,[bl,bw]=gab(b);const R=L+W+bl+bw+m;if(X>R||X<-R||Z>R||Z<-R)return 0;const S=Math.sin(b.a),K=Math.cos(b.a),c=Math.abs(s*S+k*K),d=Math.abs(s*K-k*S);const e1=L+bl*c+bw*d+m-Math.abs(X*s+Z*k);if(e1<=0)return 0;const e2=W+bl*d+bw*c+m-Math.abs(X*k-Z*s);if(e2<=0)return 0;const e3=bl+L*c+W*d+m-Math.abs(X*S+Z*K);if(e3<=0)return 0;const e4=bw+L*d+W*c+m-Math.abs(X*K-Z*S);if(e4<=0)return 0;return Math.min(e1,e2,e3,e4)}
// axe de sortie le plus court, de b vers a
export function sortie(a,b){const S0=Math.sin(a.a),K0=Math.cos(a.a),[L,W]=gab(a),e=recouvre(a.x,a.z,S0,K0,L,W,b);if(!e)return null;const[bl,bw]=gab(b),S=Math.sin(b.a),K=Math.cos(b.a),X=a.x-b.x,Z=a.z-b.z,c=Math.abs(S0*S+K0*K),d=Math.abs(S0*K-K0*S);let r=null;for(const[u,v,q]of[[S0,K0,L+bl*c+bw*d],[K0,-S0,W+bl*d+bw*c],[S,K,bl+L*c+W*d],[K,-S,bw+L*d+W*c]]){const p=X*u+Z*v,f=q-Math.abs(p);if(!r||f<r[2])r=[p<0?-u:u,p<0?-v:v,f]}return r}
const sm=u=>{u=u<0?0:u>1?1:u;return u*u*(3-2*u)};
// écart latéral prévu (positif : vers la gauche) à l'abscisse od
export const ecartA=(p,od)=>p?p.o0+(p.o1-p.o0)*sm((od-p.s0)/p.T):0;
const plan=(o0,o1,od,bus)=>({o0,o1,s0:od,T:Math.abs(o1-o0)*(bus?3.3:2.5)+(bus?2.2:1.5)});
const Q=[0,0,0,0];
// avance le long du tracé ; rend la distance libre et ce qui bloque
export function balaye(c,ch,o,D,V,m,pas=1.3,d0=0){const[L,W]=gab(c);for(let d=d0;d<=D;d+=pas){ch(d,Q);const e=o(d),t=(o(d+.5)-e)*2,dx=Q[2],dz=Q[3];const x=Q[0]+dz*e,z=Q[1]-dx*e;let s=dx+dz*t,k=dz-dx*t;const n=Math.hypot(s,k)||1;s/=n;k/=n;const M=d-d0<1.5?Math.min(m,.02):m;for(const b of V)if(recouvre(x,z,s,k,L,W,b,M))return{d:d-d0,b}}return null}
// ce qui ne bougera pas tout seul
export const fixe=b=>Math.abs(b.v||0)<.4&&!(b.sx||b.sz)&&(b.bus?b.bus.m!='roule'?b.bus.t>2.2||b.bus.m=='ferme':(b.bus.bl||0)>7:b.ai?(b.ai.block||0)>9:true);
export const mob=(c,b)=>Math.max(0,(b.v||0)*Math.cos(b.a-c.a));
const BUS_=[.6,1.2,1.8,2.4,3,3.6,4.3,5,-.6,-1.1,-1.6],AUTO=[.5,1,1.5,2,2.6,3.2,3.8,4.5,-.5,-1,-1.5];
// cherche l'écart le plus faible qui passe ; E : push (décor), borne(x,z) distance hors chaussée tolérée
export function cherche(c,ch,o0,od,F,V,E,rec=0,tol=0,d0=99){const bus=!!c.bus,[L,W]=gab(c),H=bus?30:23;let best=null;const ch2=rec?(d,o)=>ch(d-rec,o):ch;
 for(const o1 of[0,...(bus?BUS_:AUTO)]){const p=plan(o0,o1,od-rec,bus),o=d=>ecartA(p,od-rec+d);const r=balaye(c,ch2,o,H,F,tol?.10:.20,1.3);if(r&&r.d<d0+rec+L*2+5)continue;const Hr=r?r.d:H;let ko=0,face=0;
  if(Math.abs(o1)>.25||Math.abs(o0)>.25)for(let d=1.5;d<Hr&&!ko;d+=2.4){const e=o(d);if(Math.abs(e)<.25)continue;ch2(d,Q);const dx=Q[2],dz=Q[3],x=Q[0]+dz*e,z=Q[1]-dx*e;for(const q of[L-W,0,W-L])if(E.push(x+dx*q,z+dz*q,W*.9)){ko=1;break}if(!ko&&E.borne&&E.borne(x,z)>(bus?.35:.9)+tol)ko=1}
  if(ko)continue;
  // quelqu'un arrive en face dans la place qu'on veut prendre
  for(const b of V){if(Math.cos(b.a-c.a)>-.3||Math.abs(b.v||0)<.6||F.includes(b))continue;const s=Math.sin(c.a),k=Math.cos(c.a),X=b.x-c.x,Z=b.z-c.z,f=X*s+Z*k,l=X*k-Z*s;if(f>-3&&f<40&&Math.abs(l-(o1-o0))<W+b.s.Wd/2+.12)face=Math.max(face,40-f)}
  const cout=Math.abs(o1)+(o1<0?.25:0)+(face?6:0)+(r?1.5:0)+Math.abs(o1-o0)*.15;if(!best||cout<best.cout)best={p,cout,face,o1}}return best}
