// Vitrines : le joueur, les passants et les voitures proches s'y reflètent vraiment (caméra symétrique par rapport à la glace)
import * as T from 'three';
import {W,U} from './monde.js';
import {GL} from './rendu.js';
import {sansTete} from './gens.js';
Object.assign(U,{mi:{value:null},miM:{value:new T.Matrix4()},miP:{value:new T.Vector4()}});
export function miroir(ren,sc,touch){const rt=new T.WebGLRenderTarget(touch?448:960,touch?252:540,{type:T.HalfFloatType,samples:touch?0:4}),c=new T.PerspectiveCamera(),f=new T.Vector3(),cc=new T.Color();let n=0;U.mi.value=rt.texture;
 return{rend(cam,P,h,cars,peds,fp){const w=U.miP.value;let s=null,b=1e9;if(h?.k)for(const q of W.shops){const dx=P.x-q.cx,dz=P.z-q.cz;if(Math.abs(dx)>14||Math.abs(dz)>14)continue;const a=dx*q.nx+dz*q.nz,t=Math.abs(dx*q.nz-dz*q.nx),e=(cam.position.x-q.cx)*q.nx+(cam.position.z-q.cz)*q.nz;if(a>0&&a<9&&t<q.w/2+3&&e>.15&&a+t*.5<b){b=a+t*.5;s=q}}
  if(!s){w.w=0;return}if(touch&&(n++&1)&&w.w)return;const nx=s.nx,nz=s.nz,d=nx*s.cx+nz*s.cz;const re=v=>{const k=2*(v.x*nx+v.z*nz-d);v.x-=k*nx;v.z-=k*nz;return v};
  cam.updateMatrixWorld();c.position.copy(re(f.copy(cam.position)));cam.getWorldDirection(f).add(cam.position);c.up.set(0,1,0);c.lookAt(re(f));c.projectionMatrix.copy(cam.projectionMatrix);c.projectionMatrixInverse.copy(cam.projectionMatrixInverse);c.updateMatrixWorld();c.matrixWorldInverse.copy(c.matrixWorld).invert();U.miM.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);w.set(nx,nz,d,1);
  const G=new Set([h.g]);for(const q of cars)if(Math.hypot(q.x-P.x,q.z-P.z)<(touch?9:16))G.add(q.o);for(const q of peds)if(Math.hypot(q.x-P.x,q.z-P.z)<(touch?6:14))G.add(q.h.g);
  const V=[];for(const o of sc.children){if(o.isLight||G.has(o))continue;if(o.visible){V.push(o);o.visible=false}}const vg=h.g.visible;h.g.visible=true;if(fp)sansTete(h,0);
  const K=GL.zgK.value,k=K.x,z=K.z,nu=ren.shadowMap.needsUpdate,bg=sc.background,ca=ren.getClearAlpha();ren.getClearColor(cc);K.x=K.z=0;ren.shadowMap.needsUpdate=false;sc.background=null;const ei=sc.environmentIntensity;sc.environmentIntensity=ei*1.7;ren.setClearColor(0,0);U.mi.value=null;ren.setRenderTarget(rt);ren.clear();ren.render(sc,c);ren.setRenderTarget(null);U.mi.value=rt.texture;ren.setClearColor(cc,ca);sc.background=bg;sc.environmentIntensity=ei;K.x=k;K.z=z;ren.shadowMap.needsUpdate=nu;
  h.g.visible=vg;if(fp)sansTete(h,1);for(const o of V)o.visible=true}}}
