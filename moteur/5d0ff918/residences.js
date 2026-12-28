// Immeubles du Plessis-Bouchard, décrits d'après les photos de rue (Panoramax) : travées, volets, balcons, corniches, combles à lucarnes.
// Une fiche = les couleurs et le rythme d'un immeuble réel ; les immeubles sans photo reprennent le même vocabulaire.
import * as T from 'three';
import {OUV} from './facades.js';
import {rnd,col,dansBati} from './monde.js';
import {FILMEES} from './filme.js';
const ROSE=[222,146,136],BRIQUE=[176,100,78],TERRE=[208,138,110],GRISB=[158,172,184],JAUNE=[226,200,140],CREME=[232,220,194],BLANC=[240,237,229];
// travées : a porte-fenêtre · v volets battants · b grande baie · B baie et balcon · L loggia à poteaux · f fenêtre · w fenêtre à volets · s petite fenêtre
//           n / N étroite et large de la Chaussée · m / M fenêtre et balconnet des barres · T bandeau de la tour · d hall · g garage · . plein · ! panneau de couleur
const LG={a:3.0,v:3.2,b:3.8,B:4.4,L:3.8,E:1.7,V:4.6,f:2.7,w:3.1,s:1.9,n:2.5,N:4.0,m:2.3,M:2.5,T:4.2,c:4.0,d:3.0,g:3.4,'.':1.8,P:3};
// fiches relevées une à une ; e = travées propres à un côté : [fraction de fin, travées, teinte des volets, couleur]
export const FICHES={
 2556:{nom:'Chaussée Jules-César',mur:[230,221,203],rdc:3.55,tv:9,tvp:.28,tr:'nnNnNnnN',gc:0,deb:.5,pig:1},
 6785:{nom:'place de la Mairie',mur:[237,233,223],soub:[233,229,219],join:1,rdc:3.8,tr:'vvv',tv:1,gc:0,cor:1,e:{11:[[.36,'vvv',1],[.66,'vv',0],[.84,'B',0],[1,'v',0]],7:[[.5,'vv',1],[1,'aB',1]],8:[[1,'vv',1]],9:[[1,'v',1]],10:[[1,'b!',1]]},pan:BRIQUE,paM:1},
 7122:{nom:'À la Tour de Nesle',mur:[240,227,194],rdc:3.3,tr:'aB!av',tv:0,gc:0,cor:1,att:1,tuile:1,pan:[198,138,126],paM:1,e:{17:[[1,'f']],18:[[1,'a']],19:[[.18,'B!',0],[.285,'a',0],[.455,'B',0],[.535,'a',0],[.65,'v',0],[.82,'B!',0],[1,'av',0]],24:[[1,'b!']],28:[[1,'b!']],30:[[.52,'LL'],[.82,'v!'],[1,'b']]}},
 4855:{nom:'résidence du Village',mur:[236,172,112],cad:[242,228,200],rdc:2.75,tr:'aBa',tv:1,gc:2,gcb:1,cor:1,pan:ROSE,att:1,tuile:1,fron:1,e:{2:[[.27,'L!',0],[.45,'a',0],[.80,'V',1],[1,'a',0]],3:[[1,'af']],0:[[1,'aa']],4:[[1,'.']],5:[[1,'aBa',0]]}},4849:{nom:'résidence du Village',mur:[236,172,112],cad:[242,228,200],rdc:2.75,tr:'aBa',tv:1,gc:2,gcb:1,cor:1,pan:ROSE,att:1,tuile:1,fron:1,e:{2:[[.62,'V',1],[1,'a',0]],0:[[1,'aa']],4:[[1,'aa']]}},4848:{nom:'résidence du Village',mur:[236,172,112],cad:[242,228,200],rdc:2.75,tr:'aBa',tv:1,gc:2,gcb:1,cor:1,pan:ROSE,att:1,tuile:1,fron:1,e:{1:[[1,'aa']],2:[[.24,'a',0],[.85,'V',1],[1,'E',0]],0:[[1,'a']],4:[[1,'f']]}},
 6990:{nom:'résidence de la Poste',mur:[233,221,192],rdc:3.7,tr:'aaaba',gc:0,cor:1,att:1,blancs:1,pil:1},
 6991:{nom:'rue de la Mairie',mur:[232,214,186],rdc:3.2,tr:'aBaBv',gc:0,cor:1,att:1,pil:1},
 6945:{nom:'résidence aux loggias',mur:[230,215,184],rdc:3.4,tr:'vLv',tv:0,gc:1,cor:1,att:1,ray:1,e:{6:[[.62,'vv'],[1,'Lv']],3:[[.3,'v'],[1,'LL']]}},
 6946:{nom:'rue Pasteur',mur:[234,219,188],rdc:3.3,tr:'a!vBa!v',tv:2,gc:0,cor:1,att:1,pan:BRIQUE,paM:1},
 6792:{nom:'résidence du bas',mur:[238,235,226],rdc:3.4,tr:'aaBa',gc:0,cor:1,att:1,pan:TERRE},
 1639:{hlm:1,mur:[240,240,238],tr:'mmMmmmM',gc:3,tv:6},1640:{hlm:1,mur:[240,240,238],tr:'mmMmmmM',gc:3,tv:6},
 4174:{nom:'centre commercial',tour:1,mur:[230,208,162],rdc:2.8,tr:'T',pan:[178,92,66],gc:0},4172:{nom:'grande tour',tour:1,mur:[232,216,184],rdc:3,tr:'T',pan:[172,88,64],gc:0},
 625:{tour:1,mur:[242,240,234],rdc:3,tr:'T',pan:[150,138,126],gc:1},654:{tour:1,mur:[242,240,234],rdc:3,tr:'T',pan:[150,138,126],gc:1},765:{tour:1,mur:[242,240,234],rdc:3,tr:'T',pan:[150,138,126],gc:1},
 3591:{nom:'le paquebot',mur:[232,220,194],rdc:3.3,tr:'NN',gc:1,deb:.3},3963:{hlm:1,mur:[238,232,218],tr:'mMnmMm',gc:1},
 6049:{hlm:1,mur:[244,242,234],tr:'mnmmnM',gc:1,tv:0},6050:{hlm:1,mur:[244,242,234],tr:'mnmmnM',gc:1,tv:0},6134:{hlm:1,mur:[236,226,206],tr:'mnmmnM',gc:1,tv:0},6135:{hlm:1,mur:[236,226,206],tr:'mnmmnM',gc:1,tv:0},6136:{hlm:1,mur:[244,242,234],tr:'mnmmnM',gc:1,tv:0},
 6481:{nom:'les coques blanches',mur:[242,239,230],rdc:3.4,tr:'c',gc:0,cime:[186,112,78]},
 3471:{nom:'rue commerçante',mur:[214,184,140],rdc:3.6,tr:'aff',gc:0,paT:1,cor:1},
};
Object.assign(FICHES,FILMEES);
const MURS=[CREME,[236,224,200],[229,212,184],[240,236,226],[233,208,170],[226,216,204]],PANS=[BRIQUE,TERRE,GRISB,JAUNE,BRIQUE,[214,160,132]];
const TR=['vvB','aab','vvL','a!Ba','bav','vBv!','a!aB','LaL','avB!a'];
export function fiche(bi,c){const F=FICHES[bi];if(F)return F;if(c.st!=3&&c.st!=4)return null;const n=c.P.length,h=rnd(bi+.37),k=rnd(bi+.73),mur=c.mes?null:MURS[h*6|0];
 if(c.H0>19)return{tour:1,mur:h<.5?[232,212,164]:[236,230,216],rdc:2.9,tr:'T',pan:PANS[k*6|0],gc:0};
 if(!c.f[0]&&n<=8&&c.Lm>22&&c.H0>8.5)return h<.62?{hlm:1,mur:c.mes?null:h<.4?[240,239,235]:[232,222,202],tr:['mmMmmmM','mMmm','MmMmmm'][k*3|0],gc:h<.3?3:0,tv:6,pig:k>.6?1:0}:{mur:c.mes?null:[230,221,203],rdc:2.9,tv:9,tvp:.25,tr:'nnNnNnnN',gc:0,deb:.5,pig:1};
 if(c.H0<7.6)return null;
 return{mur,rdc:3.0+.5*(k>.6),tr:TR[(h*97|0)%TR.length],tv:c.vol==1?(k<.5?1:2):c.vol==2?4:c.vol==3?5:k<.6?0:6,gc:k<.55?0:k<.8?1:2,cor:1,att:!c.f[0]&&c.H0>8.6&&n>4?1:0,tuile:k>.75?1:0,pil:h>.45?1:0,pan:PANS[(h*31|0)%6],paM:(h*31|0)%6%4==0?1:0}}
const C3=a=>col(...a);
// découpe un côté en travées qui le remplissent exactement
function travees(L,s){const l=[];for(const c of s)if(c=='!')l[l.length-1].p=1;else if(LG[c])l.push({c,w:LG[c],p:0});if(!l.length)return[];const o=[];let S=0,i=0;while(S+l[i%l.length].w*.55<L&&o.length<60){const b=l[i%l.length];o.push({...b});S+=b.w;i++}if(!o.length)o.push({c:'.',w:L,p:0}),S=L;const k=L/S;let x=0;for(const b of o){b.x0=x;x+=b.w*k;b.x1=x}return o}
// un côté d'immeuble : g = murs, D = reliefs, bal = balcons
export function cote(F,e,i,X){const{g,D,bal,base,H0,bi,mur,front,ts,zt}=X,{p,q,L,nx,ny}=e,dx=(q[0]-p[0])/L,dy=(q[1]-p[1])/L;
 const at=(x,o=0)=>[p[0]+dx*x+nx*o,p[1]+dy*x+ny*o];
 const quad=(x0,x1,y0,y1,C,la=0,O=null,pa=0,ti=0,al=0,off=0,y1b=y1)=>{let cx=1,cy=1,ox=0,oy=0;if(O&&la){const r=OUV[la];cx=(O[2]-O[0])/(r[2]-r[0]);cy=(O[3]-O[1])/(r[3]-r[1]);ox=O[0]-r[0]*cx;oy=O[1]-r[1]*cy}const w=[-1-la,Math.min(32000,H0*100|0),pa,(ti|0)+32*(al|0)],f=[ox,oy,cx,cy],v=(x,y)=>{const a=at(x,off);return g.v(a[0],base+y,-a[1],nx,-ny,C,(x-ox)/cx,(y-oy)/cy,w,f)};const a=v(x0,y0),b=v(x1,y0),c=v(x1,y1b),d=v(x0,y1);g.q(a,b,c,d)};
 const bloc=(x,o,y,a,b,h,c)=>{const k=at(x,o);D.bloc(k[0],base+y,-k[1],dx,-dy,a,b,h,c)};
 const M=mur,So=F.soub?C3(F.soub):M.clone().multiplyScalar(.95),PA=F.paT?1:0,W2=C3(F.cad||[244,242,236]),Pn=F.pan?C3(F.pan):M,rz=n=>rnd(bi*1.7+i*3.1+n);
 const H=H0,nF=F.hlm?Math.max(1,Math.round(H/2.75)):1+Math.max(1,Math.round((H-F.rdc)/2.85)),r0=F.hlm?H/nF:F.rdc,et=(H-r0)/Math.max(1,nF-1),att=F.att&&nF>2&&X.comb;
 const HM=att?H-et:H;// haut du mur droit
 const libreBal=(x,w,y,d)=>{for(const[u,o]of[[-w/2,.3],[w/2,.3],[-w/2,d],[w/2,d],[0,d]]){const a=at(x+u,o),b=dansBati(a[0],-a[1],bi);if(b&&b.base+b.top>base+y-.3)return false}return true};
 const gc=(x,y,w)=>bal.push([...at(x,.02),base+y,Math.atan2(nx,-ny),w,F.gc==3?0:F.gc||0,.07,1,1]);// garde-corps seul, au nu du mur
 // pignon au-dessus de l'égout
 for(let k=0;k+1<ts.length;k++){const a=ts[k],b=ts[k+1],za=zt(a),zb=zt(b);if(za>H+.05||zb>H+.05)quad(a*L,b*L,H,Math.max(H,za),M,0,null,F.pig&&L<16?2:PA,0,0,0,Math.max(H,zb))}
 if(e.v&&(e.v>1||L<10)||L<1.7){quad(0,L,-1.2,HM,M,0,null,PA);return}
 // pignon aveugle en pierre
 if(F.pig&&L<18&&L<X.Lm*.45){const C=C3([222,206,176]),n=Math.max(1,Math.round((H-1)/2.9));quad(0,L,-1.2,H,C,0,null,5);if(L>9&&rz(1)<.7)for(let k=0;k<n;k++){const x=L*.62,y=1.1+k*(H-.6)/n;quad(x-.95,x+.95,y,y+1.3,C,rz(k)<.4?21:24,[x-.6,y+.12,x+.6,y+1.2],5,10,rz(k+.5)*200,.03)}return}
 // tour : bandeaux d'allège en terre cuite et bandes de fenêtres
 if(F.tour){const large=L>3.4,n=nF;for(let k=0;k<n;k++){const y0=k?r0+(k-1)*et:0,y1=k?y0+et:r0;if(!large){quad(0,L,k?y0:-1.2,y1,M,k&&L>2.6?24:0,[L/2-.5,y0+.9,L/2+.5,y0+2.1],0,6,rz(k)*300);continue}if(!k){quad(0,L,-1.2,y1,M.clone().multiplyScalar(.9),0);continue}if(e.bas>y0+1.1){quad(0,L,y0,y1,M);continue}quad(0,L,y0,y0+.98,Pn,0);const b=travees(L,'T');b.forEach((t,j)=>{const c=(t.x0+t.x1)/2,w=(t.x1-t.x0);quad(t.x0,t.x1,y0+.98,y1,M.clone().multiplyScalar(.92),25,[t.x0+.06,y0+1.02,t.x1-.06,y1-.14],0,8,rz(k*7+j)*900);if(j%3==1&&libreBal(c,w,y0,1.2))bal.push([...at(c,.02),base+y0,Math.atan2(nx,-ny),w*.97,3,1.15,1])});bloc(L/2,.05,y0+.90,L/2,.07,.10,C3([236,228,210]))}return}
 const com=e.s[8],parts=F.e?.[i]||[[1,F.tr,F.tv]];let x00=0;const bays=[];for(const[fr,s,tv,cl]of parts){for(const b of travees(L*fr-x00,s))bays.push({...b,x0:b.x0+x00,x1:b.x1+x00,tv:tv??F.tv??0});x00=L*fr}
 const idx=front?bays.reduce((m,b,k)=>Math.abs((b.x0+b.x1)/2-L*.5)<Math.abs((bays[m].x0+bays[m].x1)/2-L*.5)?k:m,0):-1,gar=front&&bays.length>4&&!com?(idx>1?0:bays.length-1):-1;
 bays.forEach((b,j)=>{const{x0,x1,c,tv}=b,w=x1-x0,xc=(x0+x1)/2,fond=b.p&&F.pan?Pn:M,pf=b.p&&F.paM?1:PA;
  for(let k=0;k<nF;k++){const y0=k?r0+(k-1)*et:-1.2,yb=k?y0:0,y1=k?y0+et:r0;if(e.bas>yb+1.1&&!(att&&k==nF-1)){quad(x0,x1,y0,y1,k?M:So,0,null,PA);continue}const al=rz(j*13+k*3.7)*1000|0,r=rz(j*5.3+k*1.9);
   if(att&&k==nF-1){if('.s'.includes(c)||w<2.2){continue}lucarne(xc,HM,et,al,tv,c);continue}
   if(!k){// rez-de-chaussée
    if(com){quad(x0,x1,y0,y1,So,0,null,0);continue}
    if(j==idx){quad(x0,x1,y0,y1,So,9,[xc-1.25,0,xc+1.25,Math.min(2.65,r0-.25)],0,8,al);bloc(xc,.55,Math.min(2.8,r0-.15),1.6,.6,.12,W2);continue}
    if(j==gar){quad(x0,x1,y0,y1,So,5,[xc-1.35,0,xc+1.35,2.35],0,6,al);continue}
    if('.PLB'.includes(c)&&!F.hlm&&rz(j+.7)<.5){quad(x0,x1,y0,y1,So);if(F.ray)raies(x0,x1);continue}
    const la=F.hlm?(r<.25?15:24):F.ray?24:tv==9?24:21,ww=Math.min(w-.5,F.hlm?1.15:1.25),sy=F.hlm?.95:1.0;quad(x0,x1,y0,y1,So,la,[xc-ww/2,sy,xc+ww/2,sy+(F.ray?1.75:1.28)],0,tv,al);if(F.ray)raies(x0,x1,xc,ww);continue}
   const q2=(la,ww,hh,sy)=>{ww=Math.min(ww,w-.25);quad(x0,x1,yb,y1,fond,la,[xc-ww/2,yb+sy,xc+ww/2,yb+sy+hh],pf,tv,al)},h=Math.min(2.18,et-.42);
   switch(c){
    case'a':q2(r<.62?16:17,1.25,h,.10);gc(xc,yb,Math.min(1.25,w-.25)+.10);break;
    case'v':q2(r<.30?18:19,r<.30?1.25:1.0,h,.10);if(r>=.30)gc(xc,yb,Math.min(1.0,w-.25)+.08);break;
    case'b':q2(20,2.35,h-.05,.12);gc(xc,yb,Math.min(2.35,w-.25)+.10);break;
    case'f':q2(21,1.2,1.3,.95);break;case'w':q2(22,1.1,1.3,.95);break;case's':q2(3,.6,.85,1.25);break;
    case'n':q2(r<(F.tvp||.2)?18:17,1.12,h,.10);if(r>=(F.tvp||.2))gc(xc,yb,Math.min(1.12,w-.25)+.10);break;
    case'm':q2(r<.16?15:24,1.12,1.36,.92);break;
    case'M':q2(r<.2?16:17,1.15,h,.06);if(libreBal(xc,1.5,yb,.6))bal.push([...at(xc,.02),base+yb,Math.atan2(nx,-ny),1.55,F.gc||0,.55,1]);break;
    case'c':if(F.cime&&k==nF-1){quad(x0,x1,yb,y1,C3(F.cime),24,[xc-.95,yb+.8,xc+.95,yb+2.05],1,tv,al);break}quad(x0,x1,yb,y1,fond,26,[x0+w*.29,yb+et*.33,x1-w*.29,yb+et*.72],0,tv,al);break;
    case'E':quad(x0,x1,yb,y1,C3([52,56,62]),10,[x0+.14,yb+.03,x1-.14,y1-.03],0,8,al,-.0);for(const x of[x0+.07,x1-.07])bloc(x,.02,yb,.09,.10,et,F.cad?C3(F.cad):W2);bloc(xc,.03,yb+et-.10,w/2-.1,.05,.12,C3([92,98,104]));for(let s=0;s<5;s++)bloc(xc-w*.22+s*w*.11,-.12,yb+.3+s*.42,.12,.03,.05,C3([150,152,154]));break;
    case'L':quad(x0,x1,yb,y1,fond,23,[x0+.16,yb+.02,x1-.16,y1-.24],pf,tv,al);for(const x of[x0+.02,x1-.02])bloc(x,.12,yb,.13,.16,et,W2);bal.push([...at(xc,.02),base+yb,Math.atan2(nx,-ny),w-.02,F.gc||0,.30,1]);break;
    case'V':{q2(19,1.35,h,.10);const W=Math.min(w*.94,4.6);if(libreBal(xc,W,yb,1.2))bal.push([...at(xc,.02),base+yb,Math.atan2(nx,-ny),W,F.gc||0,1.2,1]);break}
    case'N':case'B':{q2(7,Math.min(w-.7,c=='N'?2.3:2.7),Math.min(2.25,et-.35),.02);const d=c=='N'?.85:1.25,W=c=='N'?w*.86:w*.95;if(libreBal(xc,W,yb,d))bal.push([...at(xc,.02),base+yb,Math.atan2(nx,-ny),W,F.gc||0,d,1]);break}
    default:quad(x0,x1,yb,y1,fond,0,null,pf)}}
  if(F.pil&&j%3==0&&j)bloc(x0,0,r0,.17,.055,HM-r0-.25,W2);
  // cadre blanc des panneaux de couleur
  if(b.p&&F.pan){for(const x of[x0,x1])bloc(x,.0,r0,.09,.05,HM-r0,W2)}});
 function raies(a,b,xc,ww){const K=C3([112,104,98]);for(let k=0;k<4;k++){const y=.62+k*.62;if(xc===undefined)bloc((a+b)/2,0,y,(b-a)/2,.012,.26,K);else for(const[u,v]of[[a,xc-ww/2-.16],[xc+ww/2+.16,b]])if(v-u>.1)bloc((u+v)/2,0,y,(v-u)/2,.012,.26,K)}}
 function lucarne(xc,y,et,al,tv,c){if(F.fron)return fronton(xc,y,et,al,tv,c);const w=c=='b'||c=='B'||c=='V'?1.05:.78,h=Math.min(2.25,et-.25);bloc(xc,-.5,y,w,.5,h,W2);quad(xc-w,xc+w,y,y+h,W2,al%3?17:16,[xc-w+.24,y+.10,xc+w-.24,y+h-.18],0,tv,al,.012);const z=C3([92,98,106]);bloc(xc,-.42,y+h,w+.14,.60,.07,W2);bloc(xc,-.46,y+h+.07,w+.06,.52,.09,z)}
 // lucarne passante à joues évasées, fronton triangulaire ou cintré selon la travée (résidence du Village)
 function fronton(xc,y,et,al,tv,c){const B=c=='B'||c=='L'||c=='V',w=c=='L'?1.75:B?1.0:.72,h=et+.05,K=c=='L'?Pn:W2,z=C3([112,104,100]),ev=.20;const V=(x,o,Y,n,k)=>{const a=at(x,o);return D.v(a[0],base+Y,-a[1],n[0]*nx+n[1]*dx,n[2],-(n[0]*ny+n[1]*dy),k,.5,.5)},fa=(P,n,k)=>{const i=P.map(([x,o,Y])=>V(x,o,Y,n,k));for(let q=1;q<i.length-1;q++)D.i.push(i[0],i[q],i[q+1])};
  // jambages évasés vers le bas, tableau, puis la fenêtre
  for(const s of[-1,1])fa([[xc+s*(w-.26),.05,y],[xc+s*(w+ev),.05,y],[xc+s*w,.05,y+h],[xc+s*(w-.26),.05,y+h]],[1,0,0],K);quad(xc-w+.24,xc+w-.24,y,y+h-.02,K,c=='L'?23:al%3?17:16,[xc-w+.27,y+.06,xc+w-.27,y+h-.24],0,0,al,.02);if(c=='L')bal.push([...at(xc,.06),base+y,Math.atan2(nx,-ny),2*w-.5,2,.07,1]);else gc(xc,y,2*w-.44);
  for(const s of[-1,1])fa([[xc+s*(w+ev),.05,y],[xc+s*(w+ev),-1.0,y],[xc+s*w,-1.0,y+h],[xc+s*w,.05,y+h]],[0,s,0],K);
  const top=B?(c=='L'?.52:.44):.50,pr=[];if(B)for(let i=0;i<=12;i++){const a=i/12*Math.PI;pr.push([xc-Math.cos(a)*(w+.12),y+h+Math.sin(a)*top])}else pr.push([xc-w-.16,y+h],[xc,y+h+top],[xc+w+.16,y+h]);
  fa(pr.map(([x,Y])=>[x,.05,Y]),[1,0,0],K);for(let i=0;i+1<pr.length;i++){const[a,b]=[pr[i],pr[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[0,-(b[1]-a[1])/l,(b[0]-a[0])/l];fa([[a[0],.16,a[1]],[b[0],.16,b[1]],[b[0],-1.5,b[1]],[a[0],-1.5,a[1]]],n,z);fa([[a[0],.16,a[1]-.09],[b[0],.16,b[1]-.09],[b[0],.16,b[1]],[a[0],.16,a[1]]],[1,0,0],W2)}}
 // descentes d'eau en zinc, dauphin en fonte au pied
 {const Zn=C3([126,132,138]),Fo=C3([62,64,66]),xs=[];if(L>5)xs.push(.22);for(let j=1;j<bays.length;j++)if(bays[j].x0-(xs.length?xs[xs.length-1]:-9)>13)xs.push(bays[j].x0);for(const x of xs){const a=at(x,.075),yb=com?r0+.05:0;D.tube([a[0],base+yb+(com?0:1.1),-a[1]],[a[0],base+HM-.12,-a[1]],.045,Zn,8);if(!com)D.tube([a[0],base-.3,-a[1]],[a[0],base+1.15,-a[1]],.054,Fo,8);for(let k=0;k<nF;k++){const y=base+(k?r0+(k-1)*et:1.6)+.4;if(y>base+yb)D.tube([a[0],y,-a[1]],[a[0],y+.035,-a[1]],.056,Zn,8)}}
  if(front&&!com&&L>6){const x=Math.min(L-.5,((bays[idx]?.x0+bays[idx]?.x1)/2||L/2)+1.9);bloc(x,.10,.45,.20,.10,.52,C3([214,212,204]));bloc(x,.205,.52,.15,.004,.36,C3([198,196,188]))}}
 // corniches
 if(F.cor&&!F.hlm){const cor=(y,o,h)=>{bloc(L/2,0,y,L/2+.02,o*.6,h*.55,W2);bloc(L/2,0,y+h*.55,L/2+o*.6,o,h*.45,W2)};if(!com||r0>3.45)cor(r0-.16,.13,.22);cor(HM-.24,att?.30:.20,.26);if(F.blancs)bloc(L/2,0,r0+et-.1,L/2,.05,.12,W2)}
 if(F.join){const J=C3([170,166,156]);for(let y=.62;y<r0-.4;y+=.62)if(!com)bloc(L/2,0,y,L/2,.006,.012,J)}}
// combles à la Mansart : versants d'ardoise ou de tuile, puis terrasson ; rend faux si l'emprise est trop découpée
export function comble(t,P,E,base,Ha,H,decale,RC,tuile){const Q=decale(P,E.map(e=>e.v&&(e.v>1||e.L<10)?0:-.95)),n=P.length;const ar=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0)/2;if(ar(Q)<ar(P)*.35)return false;let mal=0,per=0;for(let i=0;i<n;i++){per+=E[i].L;const a=P[i],b=P[(i+1)%n],c=Q[i],d=Q[(i+1)%n];if((b[0]-a[0])*(d[0]-c[0])+(b[1]-a[1])*(d[1]-c[1])<-.02)mal+=E[i].L}if(mal>per*.10)return false;
 return()=>{const h=H-Ha,sl=Math.hypot(1,h/.95);const o0=(tuile?0:2)*256;for(let i=0;i<n;i++){const e=E[i];if(e.L<.05)continue;const a=P[i],b=P[(i+1)%n],c=Q[(i+1)%n],d=Q[i],k=h/.95/sl,ny=1/sl;const v=(p,y,u,w)=>t.v(p[0],base+y,-p[1],e.nx*k,ny,-e.ny*k,RC,o0+u/2.4,w/2.4);const o=v(a,Ha,0,0);v(b,Ha,e.L,0);v(c,H,e.L-.9,h*1.06);v(d,H,.9,h*1.06);t.q(o,o+1,o+2,o+3)}
  let tri;try{tri=T.ShapeUtils.triangulateShape(Q.map(p=>new T.Vector2(...p)),[])}catch(e){tri=[]}const o=t.p.length/3;for(const p of Q)t.v(p[0],base+H,-p[1],0,1,0,col(150,150,150),768+(p[0]-P[0][0])/2.2,(p[1]-P[0][1])/2.2);for(const f of tri)t.i.push(o+f[0],o+f[1],o+f[2])}}
// toit-terrasse à débord mince
export function debord(D,P,E,z,o,decale){const Q=decale(P,E.map(e=>e.v?0:o)),K=C3([238,235,226]),n=P.length;for(let i=0;i<n;i++){const e=E[i];if(e.L<.05||e.v)continue;const a=P[i],b=P[(i+1)%n],c=Q[(i+1)%n],d=Q[i];let k=D.v(a[0],z,-a[1],0,-1,0,K,.5,.5);D.v(b[0],z,-b[1],0,-1,0,K,.5,.5);D.v(c[0],z,-c[1],0,-1,0,K,.5,.5);D.v(d[0],z,-d[1],0,-1,0,K,.5,.5);D.q(k,k+1,k+2,k+3);k=D.v(d[0],z,-d[1],e.nx,0,-e.ny,K,.5,.5);D.v(c[0],z,-c[1],e.nx,0,-e.ny,K,.5,.5);D.v(c[0],z+.16,-c[1],e.nx,0,-e.ny,K,.5,.5);D.v(d[0],z+.16,-d[1],e.nx,0,-e.ny,K,.5,.5);D.q(k,k+1,k+2,k+3);k=D.v(a[0],z+.16,-a[1],0,1,0,K,.5,.5);D.v(b[0],z+.16,-b[1],0,1,0,K,.5,.5);D.v(c[0],z+.16,-c[1],0,1,0,K,.5,.5);D.v(d[0],z+.16,-d[1],0,1,0,K,.5,.5);D.q(k,k+1,k+2,k+3)}}
