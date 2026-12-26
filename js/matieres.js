// Matières photographiées (Poly Haven, CC0) : images, piles de couches et relief
import * as T from 'three';
import {image} from './monde.js?v=a65ec054';
const IM={};
export const charge=(l,cb,d='mat/')=>Promise.all(l.map(async n=>{IM[n]=await image(d+n+'.webp',cb)}));
export const img=n=>IM[n];
export function tx(n,srgb=1,an=8,rep=1){const t=new T.Texture(IM[n]);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=an;t.needsUpdate=true;return t}
// image verticale de k couches → texture en couches (v vers le haut)
export function couches(n,k,N,srgb,an){const c=document.createElement('canvas');c.width=N;c.height=N*k;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(IM[n],0,0,N,N*k);const s=g.getImageData(0,0,N,N*k).data,d=new Uint8Array(N*N*4*k);for(let l=0;l<k;l++)for(let y=0;y<N;y++)d.set(s.subarray((l*N+N-1-y)*N*4,(l*N+N-y)*N*4),(l*N+y)*N*4);const t=new T.DataArrayTexture(d,N,N,k);t.format=T.RGBAFormat;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=an;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t}
// normale perturbée par une carte de relief, sans tangentes stockées
export const RELIEF=`vec3 relief(vec3 e,vec3 n,vec3 m,vec2 uv){vec3 q0=dFdx(e),q1=dFdy(e);vec2 s0=dFdx(uv),s1=dFdy(uv);vec3 a=cross(q1,n),b=cross(n,q0);vec3 t=a*s0.x+b*s1.x,c=a*s0.y+b*s1.y;float d=max(dot(t,t),dot(c,c));float k=d==0.?0.:inversesqrt(d);return normalize(t*m.x*k+c*m.y*k+n*m.z);}
`;
