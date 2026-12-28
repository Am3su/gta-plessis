// Textures serrées sur place : chaque image est compressée par la carte graphique au format natif des puces Apple (ASTC 4×4),
// quatre fois moins de mémoire et une lecture plus rapide, sans télécharger un octet de plus.
import * as T from 'three';
const FMT=T.RGBA_ASTC_4x4_Format,FS=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;
#ifdef PILE
uniform sampler2DArray s;
#else
uniform sampler2D s;
#endif
uniform ivec2 dim;uniform int lod,cou;uniform ivec3 op;/* renverser, sRGB, alpha */out uvec4 o;
vec4 lis(ivec2 p){p=min(p,dim-1);if(op.x>0)p.y=dim.y-1-p.y;
#ifdef PILE
 vec4 c=texelFetch(s,ivec3(p,cou),lod);
#else
 vec4 c=texelFetch(s,p,lod);
#endif
 if(op.y>0)c.rgb=mix(c.rgb*12.92,1.055*pow(max(c.rgb,vec3(1e-6)),vec3(1./2.4))-.055,step(.0031308,c.rgb));if(op.z<1)c.a=1.;return clamp(c,0.,1.)*255.;}
uint R[4];void met(uint v,int a){R[a>>5]|=v<<(a&31);int r=a&31;if(r>24)R[(a>>5)+1]|=v>>(32-r);}
// les poids s'écrivent à l'envers depuis la fin du bloc
int W0=0;void poids(uint v,int n){for(int i=0;i<n;i++){if((v>>i&1u)>0u){int a=127-W0;R[a>>5]|=1u<<(a&31);}W0++;}}
uint trits(uint a,uint b,uint c,uint d,uint e){uint C=c==2u&&b==2u?12u|a:c==2u?b<<4|a<<2|3u:c<<4|b<<2|a;return d==2u&&e==2u?(C>>2)<<5|28u|(C&3u):e==2u?d<<7|96u|C:e<<7|d<<5|C;}
const int K12[12]=int[12](0,4,8,2,6,10,11,7,3,9,5,1);const float V12[12]=float[12](0.,5.,11.,17.,23.,28.,36.,41.,47.,53.,59.,64.);
const int K6[6]=int[6](0,2,4,5,3,1);const float V6[6]=float[6](0.,12.,25.,39.,52.,64.);
int pas(float t){t=clamp(t,0.,1.)*64.;if(op.z>0){int k=int(t/12.8+.5);k=min(k,5);int b=k;float e=abs(V6[k]-t);if(k>0&&abs(V6[k-1]-t)<e){b=k-1;e=abs(V6[b]-t);}if(k<5&&abs(V6[k+1]-t)<e)b=k+1;return b;}
 int k=min(int(t/5.818+.5),11),b=k;float e=abs(V12[k]-t);if(k>0&&abs(V12[k-1]-t)<e){b=k-1;e=abs(V12[b]-t);}if(k<11&&abs(V12[k+1]-t)<e)b=k+1;return b;}
void main(){ivec2 b=ivec2(gl_FragCoord.xy)*4;vec4 p[16];vec4 m=vec4(0.),lo=vec4(255.),hi=vec4(0.);for(int i=0;i<16;i++){p[i]=lis(b+ivec2(i&3,i>>2));m+=p[i];lo=min(lo,p[i]);hi=max(hi,p[i]);}m/=16.;
 // axe principal des couleurs du bloc
 mat4 cv=mat4(0.);for(int i=0;i<16;i++){vec4 d=p[i]-m;cv+=outerProduct(d,d);}vec4 a=hi-lo+vec4(.01,.013,.007,.003);{float g=0.;int j=0;for(int i=0;i<4;i++)if(cv[i][i]>g){g=cv[i][i];j=i;}if(g>0.)a=cv[j];}for(int i=0;i<5;i++){a=cv*a;float l=max(max(abs(a.x),abs(a.y)),max(abs(a.z),abs(a.w)));if(l<1e-6){a=vec4(.5);break;}a/=l;}a/=max(length(a),1e-6);
 float t0=1e9,t1=-1e9;for(int i=0;i<16;i++){float t=dot(p[i]-m,a);t0=min(t0,t);t1=max(t1,t);}
 vec4 e0=clamp(m+a*t0,0.,255.),e1=clamp(m+a*t1,0.,255.);int w[16];
 for(int n=0;n<3;n++){e0=floor(e0+.5);e1=floor(e1+.5);if(dot(e1.rgb,vec3(1.))<dot(e0.rgb,vec3(1.))){vec4 x=e0;e0=e1;e1=x;}
  vec4 d=e1-e0;float q=max(dot(d,d),1e-4);float A=0.,B=0.,C=0.;vec4 X=vec4(0.),Y=vec4(0.);for(int i=0;i<16;i++){w[i]=pas(dot(p[i]-e0,d)/q);float v=(op.z>0?V6[w[i]]:V12[w[i]])/64.,u=1.-v;A+=u*u;B+=u*v;C+=v*v;X+=u*p[i];Y+=v*p[i];}
  if(n==2)break;float D=A*C-B*B;if(D<1e-3)break;e0=clamp((X*C-Y*B)/D,0.,255.);e1=clamp((Y*A-X*B)/D,0.,255.);}
 R[0]=R[1]=R[2]=R[3]=0u;met(op.z>0?0x43u:0x251u,0);met(op.z>0?12u:8u,13);uvec4 E0=uvec4(e0),E1=uvec4(e1);met(E0.r,17);met(E1.r,25);met(E0.g,33);met(E1.g,41);met(E0.b,49);met(E1.b,57);if(op.z>0){met(E0.a,65);met(E1.a,73);}
 int nb=op.z>0?1:2;for(int g=0;g<4;g++){uint M[5],t[5];for(int i=0;i<5;i++){int k=g*5+i;uint v=k<16?uint(op.z>0?K6[w[k]]:K12[w[k]]):0u;M[i]=v&uint((1<<nb)-1);t[i]=v>>nb;}uint Q=trits(t[0],t[1],t[2],t[3],t[4]);poids(M[0],nb);poids(Q&3u,2);if(g==3)break;poids(M[1],nb);poids(Q>>2&3u,2);poids(M[2],nb);poids(Q>>4&1u,1);poids(M[3],nb);poids(Q>>5&3u,2);poids(M[4],nb);poids(Q>>7,1);}
 o=uvec4(R[0],R[1],R[2],R[3]);}`;
let ren=null,gl=null,P={},fb=null,cible=null,VA=null,ok=false,file=Promise.resolve();const EN=new Set();
export const serreur={get actif(){return ok},get ouvrier(){return sur},n:0,gagne:0,loin:0};
export function prepareSerre(r){ren=r;gl=r.getContext();try{const e=gl.getExtension('WEBGL_compressed_texture_astc');ok=!!e&&!/[?&]brut\b/.test(location.search)&&epreuve(e)}catch(x){console.warn(x);ok=false}return ok}
// épreuve au démarrage : une petite image est serrée puis relue par la carte ; si elle revient abîmée, on garde les images pleines
function epreuve(e){const N=64,A=new Uint8Array(N*N*4);for(let i=0;i<N*N;i++){const x=i%N,y=i/N|0;A[i*4]=x*4;A[i*4+1]=y*4;A[i*4+2]=128+100*Math.sin(x*.3)*Math.cos(y*.2);A[i*4+3]=255}const M=blocs(A,{W:N,H:N,mips:0}).lit(),t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,e.COMPRESSED_RGBA_ASTC_4x4_KHR,N,N);gl.compressedTexSubImage2D(gl.TEXTURE_2D,0,0,0,N,N,e.COMPRESSED_RGBA_ASTC_4x4_KHR,M[0].data);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
 const s=(k,c)=>{const x=gl.createShader(k);gl.shaderSource(x,c);gl.compileShader(x);return x},p=gl.createProgram();gl.attachShader(p,s(gl.VERTEX_SHADER,'#version 300 es\nvoid main(){gl_Position=vec4(vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.),0.,1.);}'));gl.attachShader(p,s(gl.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;uniform sampler2D s;out vec4 o;void main(){o=texelFetch(s,ivec2(gl_FragCoord.xy),0);}'));gl.linkProgram(p);const q=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,q);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,N,N);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,q,0);gl.viewport(0,0,N,N);gl.useProgram(p);gl.uniform1i(gl.getUniformLocation(p,'s'),0);gl.bindVertexArray(VA);gl.drawArrays(gl.TRIANGLES,0,3);const B=new Uint8Array(N*N*4);gl.readPixels(0,0,N,N,gl.RGBA,gl.UNSIGNED_BYTE,B);gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteTexture(t);gl.deleteTexture(q);gl.deleteProgram(p);ren.resetState();let E=0;for(let i=0;i<B.length;i++)E+=Math.abs(A[i]-B[i]);E/=B.length;serreur.epreuve=E;while(gl.getError());if(E<5)embauche(A,N,M[0].data);return E<5}
function prog(pile){if(P[pile])return P[pile];const s=(t,c)=>{const x=gl.createShader(t);gl.shaderSource(x,c);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error('serre '+gl.getShaderInfoLog(x));return x};const p=gl.createProgram();gl.attachShader(p,s(gl.VERTEX_SHADER,'#version 300 es\nvoid main(){gl_Position=vec4(vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.),0.,1.);}'));gl.attachShader(p,s(gl.FRAGMENT_SHADER,pile?FS.replace('es\n','es\n#define PILE\n'):FS));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('serre '+gl.getProgramInfoLog(p));const u={};for(const n of['s','dim','lod','cou','op'])u[n]=gl.getUniformLocation(p,n);return P[pile]={p,u}}
// compresse toutes les tailles d'une image ; rend un tableau de niveaux prêts pour la carte
function blocs(im,o){const g=etapes(im,o);let r;do r=g.next();while(!r.done);return r.value}
function*etapes(im,{retourne,srgb,alpha,couches=0,mips=1,W,H,doux=0}){const pile=couches?1:0,{p,u}=prog(pile),C=pile?gl.TEXTURE_2D_ARRAY:gl.TEXTURE_2D;const nv=mips?Math.floor(Math.log2(Math.max(W,H)))+1:1,F=srgb?gl.SRGB8_ALPHA8:gl.RGBA8;
 const tx=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(C,tx);for(const[k,v]of[[gl.UNPACK_FLIP_Y_WEBGL,false],[gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false],[gl.UNPACK_ALIGNMENT,4],[gl.UNPACK_ROW_LENGTH,0],[gl.UNPACK_SKIP_ROWS,0],[gl.UNPACK_SKIP_PIXELS,0],[gl.UNPACK_IMAGE_HEIGHT,0],[gl.UNPACK_SKIP_IMAGES,0],[gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE]])gl.pixelStorei(k,v);gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER,null);
 if(pile){gl.texStorage3D(C,nv,F,W,H,couches);gl.texSubImage3D(C,0,0,0,0,W,H,couches,gl.RGBA,gl.UNSIGNED_BYTE,im)}else{gl.texStorage2D(C,nv,F,W,H);if(im.BYTES_PER_ELEMENT)gl.texSubImage2D(C,0,0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,im);else gl.texSubImage2D(C,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,im)}
 gl.texParameteri(C,gl.TEXTURE_MIN_FILTER,nv>1?gl.NEAREST_MIPMAP_NEAREST:gl.NEAREST);gl.texParameteri(C,gl.TEXTURE_MAG_FILTER,gl.NEAREST);if(nv>1)gl.generateMipmap(C);
 const bw=W+3>>2,bh=H+3>>2;const rt=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,rt);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32UI,bw,bh);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.bindTexture(gl.TEXTURE_2D,null);fb=fb||gl.createFramebuffer();VA=VA||gl.createVertexArray();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,rt,0);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!=gl.FRAMEBUFFER_COMPLETE)throw new Error('serre cible');
 for(const c of[gl.BLEND,gl.DEPTH_TEST,gl.SCISSOR_TEST,gl.CULL_FACE,gl.STENCIL_TEST,gl.SAMPLE_ALPHA_TO_COVERAGE,gl.POLYGON_OFFSET_FILL])gl.disable(c);gl.colorMask(true,true,true,true);gl.useProgram(p);gl.bindVertexArray(VA);gl.uniform1i(u.s,0);gl.uniform3i(u.op,retourne?1:0,srgb?1:0,alpha?1:0);
 // tout est lu d'un bloc, une fois le travail fini : la carte ne fait jamais attendre le jeu
 let tot=0;const L=[];for(let l=0;l<nv;l++){const w=Math.max(1,W>>l),h=Math.max(1,H>>l),a=w+3>>2,b=h+3>>2,n=a*b*16*(couches||1);L.push({w,h,a,b,o:tot,n});tot+=n}
 const pb=gl.createBuffer();gl.bindBuffer(gl.PIXEL_PACK_BUFFER,pb);gl.bufferData(gl.PIXEL_PACK_BUFFER,tot,gl.STREAM_READ);gl.pixelStorei(gl.PACK_ALIGNMENT,4);
 for(let l=0;l<nv;l++){const v=L[l];gl.viewport(0,0,v.a,v.b);gl.uniform2i(u.dim,v.w,v.h);gl.uniform1i(u.lod,l);for(let k=0;k<(couches||1);k++){if(pile)gl.uniform1i(u.cou,k);if(doux&&v.a*v.b>3e4){const pa=Math.ceil(24e3/v.a);gl.enable(gl.SCISSOR_TEST);for(let y=0;y<v.b;y+=pa){gl.scissor(0,y,v.a,pa);gl.drawArrays(gl.TRIANGLES,0,3);gl.flush();yield 1}gl.disable(gl.SCISSOR_TEST)}else gl.drawArrays(gl.TRIANGLES,0,3);gl.readPixels(0,0,v.a,v.b,gl.RGBA_INTEGER,gl.UNSIGNED_INT,v.o+k*v.a*v.b*16)}}
 gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);const sy=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(C,null);ren.resetState();
 return{L,lit(brut){const D=new Uint8Array(tot);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,pb);gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,D);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);gl.deleteBuffer(pb);gl.deleteTexture(tx);gl.deleteTexture(rt);gl.deleteSync(sy);if(brut)return D;return L.map(v=>({data:D.subarray(v.o,v.o+v.n),width:v.w,height:v.h}))},pret(){const s=gl.clientWaitSync(sy,0,0);return s!=gl.TIMEOUT_EXPIRED}}}
// L'ouvrier : un second fil, avec sa propre petite carte graphique. Il décode, compresse et relit les images ; le jeu, lui, ne s'arrête jamais.
// Une épreuve au départ compare son travail à celui du jeu : au moindre écart, ou s'il se tait, tout se fait comme avant.
let OUV=null,sur=0,no=0;const ATT=new Map(),SRC=new WeakMap();
const demande=(d,tr,ms=9000)=>new Promise((o,x)=>{const id=++no,h=setTimeout(()=>{ATT.delete(id);x(new Error('ouvrier muet'))},ms);ATT.set(id,r=>{clearTimeout(h);ATT.delete(id);r.er?x(Object.assign(new Error(r.er),{im:r.im})):o(r)});OUV.postMessage({...d,id},tr||[])});
const ARR=()=>{sur=0;try{OUV?.terminate()}catch(e){}OUV=null;for(const f of[...ATT.values()])f({er:'ouvrier arrêté'})};let ratages=0;const rate=e=>{console.warn('ouvrier',e.message);if(++ratages>2)ARR()};
function corps(){const CV=new OffscreenCanvas(4,4);gl=CV.getContext('webgl2',{antialias:false,depth:false,stencil:false});const att=ms=>new Promise(r=>setTimeout(r,ms));let F=Promise.resolve();
 self.onmessage=e=>{const d=e.data;if(d.lis){createImageBitmap(new Blob([d.lis]),{premultiplyAlpha:'none',colorSpaceConversion:'none'}).then(im=>self.postMessage({id:d.id,im},[im]),x=>self.postMessage({id:d.id,er:'lecture '+x}));return}
  F=F.then(async()=>{try{if(!gl||gl.isContextLost())throw'carte perdue';const g=etapes(d.im,d.o);let r;while(!(r=g.next()).done)await att(3);const b=r.value;for(let k=0;k<900&&!b.pret();k++)await att(k<20?2:6);const D=b.lit(1);if(gl.isContextLost())throw'carte perdue';d.im.close?.();self.postMessage({id:d.id,D,L:b.L.map(v=>[v.o,v.n,v.w,v.h])},[D.buffer])}catch(x){const im=d.im instanceof ImageBitmap&&d.im.width?d.im:null;self.postMessage({id:d.id,er:'travail '+x,im},im?[im]:[])}})}}
function embauche(A,N,ref){if(!self.Worker||!self.OffscreenCanvas||!self.createImageBitmap||/[?&]seul\b/.test(location.search))return;try{const code="let gl=null,P={},fb=null,VA=null;const ren={resetState(){}},FS="+JSON.stringify(FS)+";\n"+prog+"\n"+etapes+"\n("+corps+")()";
 OUV=new Worker(URL.createObjectURL(new Blob([code],{type:'text/javascript'})));OUV.onmessage=e=>ATT.get(e.data.id)?.(e.data);OUV.onerror=e=>{console.warn('ouvrier',e.message);ARR()};
 demande({im:A,o:{W:N,H:N,mips:0,doux:1}},null,20000).then(r=>{let q=0;for(let i=0;i<ref.length;i+=16){let j=0;while(j<16&&ref[i+j]==r.D[i+j])j++;if(j==16)q++}sur=q>=ref.length/16*.9?1:0;if(!sur){console.warn('ouvrier : écart',q);ARR()}}).catch(e=>{console.warn(e.message);ARR()})}catch(e){console.warn(e);ARR()}}
// remplace, dans la texture même, l'image pleine par sa version serrée
async function fait(t,o){if(!ok||t.isCompressedTexture)return t;const pile=!!t.isDataArrayTexture,i=t.image;if(!i||pile&&!i.data)return t;const W=i.width,H=i.height;if(W*H<65536||!ren)return t;if(!pile&&i.data)return t;
 const R={retourne:!pile&&t.flipY,srgb:t.colorSpace==T.SRGBColorSpace,alpha:!!o.alpha,couches:pile?i.depth:0,mips:t.generateMipmaps&&t.minFilter!=T.LinearFilter&&t.minFilter!=T.NearestFilter,W,H};let M=null,im=pile?i.data:i;
 if(sur&&!pile&&self.ImageBitmap&&i instanceof ImageBitmap)try{const r=await demande({im:i,o:{...R,doux:rythme.ms>0}},[i]);M=r.L.map(([a,n,w,h])=>({data:r.D.subarray(a,a+n),width:w,height:h}));serreur.loin++}catch(e){rate(e);im=e.im||(SRC.has(i)?await decode(SRC.get(i),1):null);if(!im)return t}
 if(!M){const b=blocs(im,R);if(!pile)im.close?.();for(let k=0;k<400&&!b.pret();k++)await new Promise(r=>setTimeout(r,k<20?2:8));M=b.lit()}if(gl.isContextLost())return t;
 const deja=ren.properties.has(t)&&ren.properties.get(t).__webglTexture;if(deja)t.dispose();const d=pile?i.depth:1;serreur.n++;serreur.gagne+=W*H*4*d*(M.length>1?1.333:1)*.75;
 t.source=new T.Source({width:W,height:H,depth:d});t.mipmaps=M;t.isCompressedTexture=true;if(pile){t.isCompressedArrayTexture=true;t.isDataArrayTexture=false}t.format=FMT;t.type=T.UnsignedByteType;t.flipY=false;t.generateMipmaps=false;t.needsUpdate=true;t.onUpdate=()=>{for(const m of M)m.data=null;t.onUpdate=null};if(rythme.ms&&!o.garde&&!pile&&!deja)try{ren.initTexture(t)}catch(e){}return t}
// une image à la fois : la mémoire de passage reste petite
export function serre(t,o={}){if(!ok)return Promise.resolve(t);const p=file.then(()=>rythme.ms?new Promise(r=>setTimeout(r,rythme.ms)):0).then(()=>fait(t,o)).catch(e=>{console.warn(e);return t});file=p;EN.add(p);p.finally(()=>EN.delete(p));return p}
export const serrees=async()=>{while(EN.size)await Promise.all([...EN])};
// change l'image d'une texture déjà posée partout (voiture proche en pleine définition, puis retour)
// décodage hors du fil du jeu quand la compression s'occupe de la suite
export const decode=async(u,ici)=>{if(ok&&self.createImageBitmap)try{const r=await fetch(u);if(r.ok){const b=await r.blob();let im=null;if(sur&&!ici)try{const a=await b.arrayBuffer();im=(await demande({lis:a},[a])).im}catch(e){rate(e)}im=im||await createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'});SRC.set(im,u);return im}}catch(e){rates.push(u+' '+(e.message||e))}const im=new Image();im.src=u;try{await im.decode()}catch(e){rates.push(u+' deux fois');throw e}return im};
// images que l'appareil n'a pas su lire : comptées, et dites dans le journal de l'application
export const rates=[];T.DefaultLoadingManager.onError=u=>rates.push(u);
// pendant la partie, une image à la fois, espacées, pour ne jamais accrocher
export const rythme={ms:0};
export async function echange(t,url,o){const im=await decode(url);const n=new T.Texture(im);n.colorSpace=t.colorSpace;n.flipY=!!o?.flip;n.anisotropy=t.anisotropy;n.wrapS=t.wrapS;n.wrapT=t.wrapT;await serre(n,{...o,garde:1});t.dispose();t.source=n.source;t.mipmaps=n.mipmaps;t.format=n.format;t.flipY=n.flipY;t.generateMipmaps=n.generateMipmaps;t.isCompressedTexture=n.isCompressedTexture;t.onUpdate=n.onUpdate;t.needsUpdate=true;return t}
export{blocs as _blocs};
