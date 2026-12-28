// ombres légères : dans la carte d'ombre (un point tous les 4 cm), chaque corps et chaque arbre projette une forme simplifiée. L'image vue, elle, garde tous ses détails
import * as T from 'three';
const L=[];// ce qui change de forme, pour l'image en cours
export const enOmbre=(o,g)=>{if(L.length>1200)L.length=0;L.push(o,g)};
const FIXES=[];// arbres proches : {o, g forme d'ombre, n nombre d'arbres dont l'ombre peut toucher la zone nette}
export const arbreOmbre=e=>FIXES.push(e);
export function poseOmbres(ren,large){const r=ren.shadowMap.render,S=[],Z=[];ren.shadowMap.render=function(l,s,c){const m=ren.shadowMap;if(!m.enabled||!l.length||!m.autoUpdate&&!m.needsUpdate||!l.some(x=>x.shadow&&(x.shadow.autoUpdate||x.shadow.needsUpdate)))return r.call(m,l,s,c);
 const gd=large();S.length=0;for(let i=0;i<L.length;i+=2){const o=L[i],g=L[i+1];if(o.geometry!==g){S.push(o,o.geometry,-1);o.geometry=g}}for(const e of FIXES){if(!e.o.visible)continue;S.push(e.o,e.o.geometry,e.o.count);if(e.g)e.o.geometry=e.g;if(!gd){e.o.count=e.n;if(!e.n){e.o.castShadow=false;Z.push(e.o)}}}
 try{r.call(m,l,s,c)}finally{for(let i=0;i<S.length;i+=3){S[i].geometry=S[i+1];if(S[i+2]>=0)S[i].count=S[i+2]}for(const o of Z)o.castShadow=true;Z.length=0;if(!gd)L.length=0}}}
// feuillage : une carte sur n, un peu plus large, tronc gardé
export function moinsDeFeuilles(g,n){const ix=g.index.array,aB=g.attributes.aB.array,P=g.attributes.position.array.slice(),out=[];let i=0;while(i<ix.length&&aB[ix[i]])out.push(ix[i++]);const nt=(ix.length-i)/3;
 // les cartes se suivent dans l'index : deux triangles ou plus, liés par leurs sommets
 let k=0;while(i<ix.length){let a=i,mx=Math.max(ix[i],ix[i+1],ix[i+2]);i+=3;while(i<ix.length&&Math.min(ix[i],ix[i+1],ix[i+2])<=mx){mx=Math.max(mx,ix[i],ix[i+1],ix[i+2]);i+=3}if(k++%n)continue;const V=new Set(ix.subarray(a,i));let x=0,y=0,z=0;for(const v of V){x+=P[v*3];y+=P[v*3+1];z+=P[v*3+2]}x/=V.size;y/=V.size;z/=V.size;const e=Math.sqrt(n)*.96;for(const v of V){P[v*3]=x+(P[v*3]-x)*e;P[v*3+1]=y+(P[v*3+1]-y)*e;P[v*3+2]=z+(P[v*3+2]-z)*e}for(let q=a;q<i;q++)out.push(ix[q])}
 const h=new T.BufferGeometry();for(const q in g.attributes)h.setAttribute(q,g.attributes[q]);h.setAttribute('position',new T.BufferAttribute(P,3));h.setIndex(new T.BufferAttribute(new Uint16Array(out),1));h.boundingSphere=g.boundingSphere;return h}
