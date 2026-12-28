// Miroir d'eau : quand on regarde le sol de près, le joueur, les passants et les voitures proches se reflètent vraiment dans la flaque
// (caméra symétrique sous le plan de l'eau, au plus une flaque à la fois) ; les immeubles et le ciel viennent des rayons.
import * as T from 'three';
import {pied} from './monde.js';
import {GL,poses} from './rendu.js';
import {sansTete} from './gens.js';
export function flaqueMiroir(ren,sc,touch){let rt=null;const c=new T.PerspectiveCamera(),f=new T.Vector3(),d=new T.Vector3(),cc=new T.Color(),M=new T.Matrix4(),S={t:null,m:M,y:0};let n=0;
 // rend null quand la caméra est trop haute ou ne regarde pas le sol
 return function rend(cam,P,h,cars,peds,fp){cam.updateMatrixWorld();poses(cam,cars,peds,h);const p=cam.position;cam.getWorldDirection(d);if(!h?.k||d.y>-.22)return null;const y0=pied(p.x,p.z),H=p.y-y0;if(H>2.5||H<.05)return null;const L=Math.min(6,H/-d.y),x=p.x+d.x*L,z=p.z+d.z*L,y=pied(x,z)+.004;if(d.y>-.38&&H>1.9)return null;
  if(touch&&(n++&1)&&S.t&&Math.abs(S.y-y)<.02)return S;S.y=y;rt=rt||new T.WebGLRenderTarget(touch?512:1024,touch?288:576,{type:T.HalfFloatType,samples:touch?2:4});
  c.up.set(0,1,0);c.position.set(p.x,2*y-p.y,p.z);c.lookAt(f.set(p.x+d.x,2*y-p.y-d.y,p.z+d.z));c.projectionMatrix.copy(cam.projectionMatrix);c.projectionMatrixInverse.copy(cam.projectionMatrixInverse);c.updateMatrixWorld();c.matrixWorldInverse.copy(c.matrixWorld).invert();M.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);
  const G=new Set([h.g]);for(const q of cars)if(q.o&&Math.hypot(q.x-x,q.z-z)<9)G.add(q.o);for(const q of peds)if(Math.hypot(q.x-x,q.z-z)<7)G.add(q.h.g);
  const V=[];for(const o of sc.children){if(o.isLight||G.has(o))continue;if(o.visible){V.push(o);o.visible=false}}const vg=h.g.visible;h.g.visible=true;if(fp)sansTete(h,0);
  const K=GL.zgK.value,k=K.x,kz=K.z,kw=K.w,nu=ren.shadowMap.needsUpdate,bg=sc.background,ca=ren.getClearAlpha();ren.getClearColor(cc);K.x=K.z=K.w=0;ren.shadowMap.needsUpdate=false;sc.background=null;ren.setClearColor(0,0);ren.setRenderTarget(rt);ren.clear();ren.render(sc,c);ren.setRenderTarget(null);ren.setClearColor(cc,ca);sc.background=bg;K.x=k;K.z=kz;K.w=kw;ren.shadowMap.needsUpdate=nu;
  h.g.visible=vg;if(fp)sansTete(h,1);for(const o of V)o.visible=true;S.t=rt.texture;return S}}
