// Carte de la ville pour les rayons : distance au mur le plus proche, hauteur, sol et teinte, lue par les ombres et les reflets.
// Un rayon qui sort de l'écran continue ici : la vitre montre l'immeuble qui est derrière nous, même si la caméra ne le voit pas.
import * as T from 'three';
import {W,HX,HY,hAt,libere} from './monde.js';
import {GL} from './rendu.js';
const DMIN=-4,DMAX=12,BAS=-20;// distance : 1/16 m ; hauteurs : 1/3 m environ
export function carteVille(pas=1){const t0=performance.now(),w=Math.round(2*HX/pas),h=Math.round(2*HY/pas),D=new Uint8Array(w*h*4),d=new Float32Array(w*h).fill(DMAX);
 // sol d'abord : altitude partout, herbe ou enrobé
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=(i+.5)*pas-HX,z=(j+.5)*pas-HY,k=(j*w+i)*4;D[k+2]=Math.max(0,Math.min(255,(hAt(x,z)-BAS)/80*255));D[k+3]=0}
 for(const e of W.em){if(!e||!e.E)continue;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const[x,y]of e.P){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  const m=DMAX,i0=Math.max(0,Math.floor((x0-m+HX)/pas)),i1=Math.min(w-1,Math.ceil((x1+m+HX)/pas)),j0=Math.max(0,Math.floor((-y1-m+HY)/pas)),j1=Math.min(h-1,Math.ceil((-y0+m+HY)/pas)),pt=e.f[0]?1:0,H=e.base+(pt?e.eave+Math.min(1.5,(e.top-e.eave)*.5):e.top);
  // teinte du mur : clarté sur 16 niveaux, chaleur sur 4
  const c=e.mc||{r:.62,g:.55,b:.44},L=Math.max(c.r,c.g,c.b),ch=c.r>.001?1-c.b/c.r:0,A=Math.max(0,Math.min(15,Math.round(Math.sqrt(L)*15)))<<4|Math.max(0,Math.min(3,Math.round(ch/.65*3)))<<2|pt<<1|1,Hq=Math.max(1,Math.min(255,Math.round((H-BAS)/80*255))),S=e.E.map(q=>[q.p[0],-q.p[1],q.q[0]-q.p[0],-(q.q[1]-q.p[1])]).filter(q=>q[2]||q[3]);
  for(const q of S)q[4]=q[2]*q[2]+q[3]*q[3];
  for(let j=j0;j<=j1;j++){const z=(j+.5)*pas-HY;for(let i=i0;i<=i1;i++){const x=(i+.5)*pas-HX;let b=1e9,c2=false;for(const q of S){const X=x-q[0],Z=z-q[1];let t=(X*q[2]+Z*q[3])/q[4];t=t<0?0:t>1?1:t;const u=X-q[2]*t,v=Z-q[3]*t,r=u*u+v*v;if(r<b)b=r;const za=q[1],zb=q[1]+q[3];if(za>z!=zb>z&&x<q[2]*(z-za)/q[3]+q[0])c2=!c2}b=Math.sqrt(b);if(c2)b=-b;const k=j*w+i;if(b<d[k]){d[k]=b;D[k*4+1]=Hq;if(c2)D[k*4+3]=A}}}}
 for(let k=0;k<d.length;k++)D[k*4]=Math.max(0,Math.min(255,Math.round((d[k]-DMIN)/(DMAX-DMIN)*255)));
 const t=new T.DataTexture(D,w,h,T.RGBAFormat,T.UnsignedByteType);t.magFilter=t.minFilter=T.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;GL.zgW.value=libere(t);W.msVille=Math.round(performance.now()-t0);return t}
