// Matières photographiées (Poly Haven, CC0) : images, piles de couches et relief
import * as T from 'three';
import {image,libere} from './monde.js';
import {serre,serreur} from './serre.js';
const IM={},VH={"mat/floor_stone_d":"c595ef","mat/toits_d":"a087e0","mat/ecorces_n":"1614a4","mat/floor_oak_n":"108de3","mat/toits_n":"a84b89","mat/dalle":"1eac34","mat/reel_d":"05571b","mat/fabric_linen_d":"a22bc4","mat/floor_carpet_wool_d":"5083a8","mat/ecorces_d":"422119","mat/floor_tile_n":"79c2dd","mat/herbe2":"ae5236","mat/murs_d":"6e4101","mat/murs_n":"3061e3","mat/litiere":"962698","mat/bitume":"b1c975","mat/herbe":"5cb25b","mat/gravier":"0deeff","mat/wall_brick_white_d":"44cfbe","mat/floor_stone_n":"548413","mat/carreau_n":"d0a653","mat/wall_brick_white_n":"57d6ed","mat/reel_n":"60365e","mat/floor_oak_d":"aed691","mat/wall_concrete_n":"b8056f","mat/wall_walnut_n":"f5617d","mat/carreau_d":"3a3b97","mat/fabric_linen_n":"ae73a4","mat/floor_tile_d":"afb47b","mat/beton_d":"148d19","mat/wall_oak_n":"0fe6a9","mat/floor_carpet_wool_n":"5bc962","mat/floor_oak_herringbone_n":"ddf124","mat/beton_n":"d6c59b","mat/granit":"faf8f1","mat/wall_walnut_d":"30b3ab","mat/bitume_n":"363e33","mat/dalle_n":"222799","mat/wall_oak_d":"3d0147","mat/floor_oak_herringbone_d":"c4e585","mat/wall_concrete_d":"59c9b2","obj/feuilles_h_s":"2b15c0","obj/feuilles_h":"bcb083","obj/feuilles":"2b64ce","obj/feuilles_s":"3ec3ac","obj/haie":"dc4db0","obj/frange":"2da1ed","img/bois":"521381"};
export const charge=(l,cb,d='mat/')=>Promise.all(l.map(async n=>{IM[n]=await image(d+n+'.webp'+(VH[d+n]?'?'+VH[d+n]:''),cb)}));
export const img=n=>IM[n];
const TXS={};
// la même matière n'est envoyée qu'une fois à la carte, quel que soit le nombre d'endroits qui s'en servent
export function tx(n,srgb=1,an=8,rep=1){if(!IM[n]&&n.endsWith('_s'))n=n.slice(0,-2);const cle=n+'|'+srgb+'|'+rep;const v=TXS[cle];if(v){v.anisotropy=Math.max(v.anisotropy,an);return v}const t=TXS[cle]=new T.Texture(IM[n]);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=an;t.needsUpdate=true;if(!/feuilles.*_s$|haie|frange/.test(n))serre(t,{alpha:/feuilles/.test(n)});return t}
// image verticale de k couches → texture en couches (v vers le haut)
export function couches(n,k,N,srgb,an){const c=document.createElement('canvas');c.width=N;c.height=N*k;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(IM[n],0,0,N,N*k);const s=g.getImageData(0,0,N,N*k).data,d=new Uint8Array(N*N*4*k);for(let l=0;l<k;l++)for(let y=0;y<N;y++)d.set(s.subarray((l*N+N-1-y)*N*4,(l*N+N-y)*N*4),(l*N+y)*N*4);const t=new T.DataArrayTexture(d,N,N,k);t.format=T.RGBAFormat;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=an;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;if(!serreur.actif)return libere(t);serre(t);return t}
// normale perturbée par une carte de relief, sans tangentes stockées
// reflet net de la rue, pris sur place et recalé : le sol, les façades et le ciel tombent au bon endroit sur la carrosserie
export const REFLET=`uniform samplerCube uQ;uniform float uA;uniform vec3 uSo;
vec3 refletRue(vec3 r,vec3 p,float l){vec3 o=p-uSo;float b=dot(o,r),t=-b+sqrt(max(0.,b*b-dot(o,o)+520.));if(r.y<-.015)t=min(t,max(.05,p.y-uSo.y+2.22)/-r.y);return textureLod(uQ,o+r*t,l).rgb;}
`;
export const VERNIS=(gain,lod='0.')=>`
#ifdef USE_CLEARCOAT
if(uA>.5){vec3 pw=cameraPosition-vViewPosition*mat3(viewMatrix),rw=inverseTransformDirection(reflect(-geometryViewDir,geometryClearcoatNormal),viewMatrix);clearcoatRadiance=refletRue(rw,pw,${lod})*${gain};}
{vec4 rt=rtLance(-vViewPosition,reflect(-geometryViewDir,geometryClearcoatNormal),0.);clearcoatRadiance=mix(clearcoatRadiance,rt.rgb*${gain},rt.a);}
#endif
`;
export const RELIEF=`vec3 relief(vec3 e,vec3 n,vec3 m,vec2 uv){vec3 q0=dFdx(e),q1=dFdy(e);vec2 s0=dFdx(uv),s1=dFdy(uv);vec3 a=cross(q1,n),b=cross(n,q0);vec3 t=a*s0.x+b*s1.x,c=a*s0.y+b*s1.y;float d=max(dot(t,t),dot(c,c));float k=d==0.?0.:inversesqrt(d);return normalize(t*m.x*k+c*m.y*k+n*m.z);}
`;

// matières relevées sur place (photos de repérage) : 0 enrobé, 1 béton de galets, 2 et 3 crépis ; couleur rapportée à la teinte du support, pente et hauteur
let RL=null;export function reel(petit){return RL=RL||{tRe:{value:couches('reel_d',4,1024,0,petit?6:12)},tRn:{value:couches('reel_n',4,1024,0,petit?4:8)}}}
