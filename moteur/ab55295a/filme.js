// Relevé à pied du 27 décembre, 16 h 30 : ce que la rue montre et que le plan n'a pas (données pures, x vers l'est, y vers le nord)
const VF='vert',NO='noir';
export const CHANTIER=7234,NEUF=7235;
// bâtiments démolis pour le chantier ; immeubles construits après le survol LiDAR
const RASE=[5014,7151,5358],HAUT={4742:[0,9.7],6998:[0,9.7],6774:[0,11.9],6925:[0,11.4],4925:9.1,5763:9.2,5761:9.2};
const delta=P=>{const o=[];let X=0,Y=0;for(const[x,y]of P){const a=Math.round(x*10),b=Math.round(y*10);o.push(a-X,b-Y);X=a;Y=b}return o};
export function corrige(M){if(M.corrige)return;M.corrige=1;for(const i of RASE)M.b[i][2]=[0,0];for(const i in HAUT){const h=HAUT[i];M.b[i][2]=Array.isArray(h)?h:[0,h]}
 M.b[CHANTIER]=[delta([[282.9,-28],[301.1,-10.9],[292.9,-2.2],[284.4,-10.1],[270.8,7.9],[261.2,.7]]),631,[0,11.6],0,0,0,0];if(M.mu){M.mu[CHANTIER*2]=0;M.mu[CHANTIER*2+1]=0}M.rc[CHANTIER]=0;
 M.b[NEUF]=[delta([[164,10],[154,18.5],[141.6,3.5],[151.5,-5]]),653,[0,9.4],0,0,0,0];if(M.mu){M.mu[NEUF*2]=0;M.mu[NEUF*2+1]=0}M.rc[NEUF]=0;
 M.fen=M.fen.filter(f=>!(styleCl((f[0]+f[2])/2,(f[1]+f[3])/2)=='rien'))}
// ---------- façades d'immeubles : mur, encadrements, soubassement, travées, volets (12 bleu ciel, 13 corail, 14 vert d'eau, 15 gris clair)
const BL=[246,245,240];
export const FILMEES={
 4925:{nom:'avenue, côté cour',mur:[236,214,184],cad:BL,rdc:2.95,tr:'fBfa',tv:0,gc:1,cor:1,att:1,tuile:1,fron:1,pan:[233,205,192]},
 5763:{nom:'avenue, côté sud',mur:[232,203,195],cad:BL,rdc:2.95,tr:'faB!af',tv:0,gc:0,cor:1,att:1,tuile:1,fron:1,pan:[232,227,212]},
 6793:{nom:'rue Frédéric-Gaillardet',mur:[240,225,190],cad:BL,soub:[234,218,184],rdc:3.1,tr:'vaBva',tv:12,gc:0,cor:1,att:1,blancs:1},
 6774:{nom:'rue Frédéric-Gaillardet, garages',mur:[241,240,236],soub:[190,160,130],rdc:3.4,tr:'fa!f',tv:0,gc:0,cor:1,att:1,pan:[196,164,132]},
 6925:{nom:'immeuble crème',mur:[236,228,210],cad:BL,rdc:2.95,tr:'faBf',tv:0,gc:0,cor:1,att:1},7235:{nom:'balcons noirs et volets bleus',mur:[238,231,212],cad:BL,rdc:2.9,tr:'BvBf',tv:12,gc:0,cor:1,att:1,tuile:1},
 5761:{nom:'balcons bleus',mur:[238,218,186],cad:BL,rdc:2.9,tr:'vBfB',tv:0,gc:0,cor:1,att:1,tuile:1},
 7129:{nom:'rue Grangeret-de-la-Grange, est',mur:[232,228,216],cad:BL,soub:[214,207,192],join:1,rdc:3.3,tr:'faBaf',tv:6,gc:0,cor:1,att:1,blancs:1},
 7123:{nom:'rue Grangeret-de-la-Grange, ouest',mur:[241,239,232],cad:BL,soub:[92,96,102],rdc:3.1,tr:'afBa',tv:0,gc:0,cor:1,att:1,tuile:1},
 7100:{nom:'rond-point, côté nord',mur:[240,226,192],cad:BL,rdc:3.0,tr:'vfB!av',tv:12,gc:0,cor:1,att:1,pan:[164,84,72],paM:1},
 7051:{nom:'rond-point, côté sud',mur:[228,200,162],cad:[240,228,204],rdc:3.1,tr:'vvfB',tv:12,gc:0,cor:1,att:1},7052:{nom:'rond-point, côté sud',mur:[228,200,162],cad:[240,228,204],rdc:3.1,tr:'vv',tv:12,gc:0,cor:1,att:1},
 4742:{nom:'centre culturel',mur:[240,239,233],cad:BL,rdc:3.7,tr:'af',tv:0,gc:3,cor:0,att:1},6998:{nom:'centre culturel, aile',mur:[240,239,233],cad:BL,rdc:3.7,tr:'fa',tv:0,gc:3,cor:0,att:1},
};
// ---------- maisons : mur, volets (0 blanc, 1 bleu, 2 brun ou rouge, 3 vert), genre (2 = pierre ou brique), chaînes d'angle
export const MAISONS={
 4869:{c:[214,190,150],v:2,st:2},4964:{c:[150,156,162],v:2},4965:{c:[236,226,190],v:2},4966:{c:[236,234,228],v:2},4968:{c:[240,238,232],v:0},4978:{c:[236,220,178],v:0},5437:{c:[232,198,174],v:0},5328:{c:[236,234,226],v:0},5455:{c:[234,230,220],v:0},5457:{c:[234,230,220],v:0},
 4308:{c:[206,176,136],v:0,st:2,p:6},4381:{c:[226,214,190],v:0},4380:{c:[206,176,136],v:0,st:2,p:6},4182:{c:[238,226,200],v:2},4184:{c:[232,222,200],v:0},4235:{c:[164,174,190],v:1},4240:{c:[164,174,190],v:1},4854:{c:[236,226,190],v:0},6058:{c:[238,226,196],v:2},4233:{c:[232,220,190],v:0},
 5459:{c:[242,240,234],v:2},5449:{c:[242,240,234],v:1},5444:{c:[214,198,160],v:1},5330:{c:[224,214,190],v:0},5027:{c:[236,225,190],v:2},5593:{c:[238,222,176],v:0},5026:{c:[232,214,176],v:0},5025:{c:[238,234,224],v:1},5116:{c:[242,188,138],v:0},
 4384:{c:[226,218,198],v:1},4387:{c:[232,228,214],v:1},4314:{c:[232,214,170],v:1,st:2,p:5},7104:{c:[196,188,174],v:0},4252:{c:[238,234,224],v:0},4803:{c:[238,234,224],v:2},4809:{c:[240,238,232],v:0},4393:{c:[240,234,220],v:0},4392:{c:[236,222,196],v:0},4232:{c:[238,230,212],v:2},4189:{c:[236,228,208],v:2},4197:{c:[238,230,212],v:0},4345:{c:[238,220,186],v:2},4267:{c:[236,226,204],v:2},
 6943:{c:[240,228,204],v:3,ch:1},6938:{c:[238,224,198],v:3,ch:1},6862:{c:[242,234,212],v:1,ch:1},6876:{c:[240,226,200],v:3,ch:1},6879:{c:[238,222,198],v:3,ch:1},6853:{c:[240,230,208],v:0,ch:1},6854:{c:[236,214,184],v:3,ch:1},6886:{c:[240,230,208],v:0},6888:{c:[236,214,184],v:3},6850:{c:[238,224,198],v:3},6851:{c:[240,230,208],v:0},6852:{c:[236,214,184],v:3},4795:{c:[240,222,204],v:0},4798:{c:[238,214,196],v:2},4316:{c:[236,226,206],v:2},
 6191:{c:[242,222,176],v:0,ch:1},6193:{c:[240,196,166],v:0},6195:{c:[242,222,176],v:3},6200:{c:[238,206,176],v:0},6205:{c:[242,222,176],v:0},6186:{c:[242,218,170],v:3},6187:{c:[238,200,170],v:0},6164:{c:[242,222,176],v:0},
};
// teintes données aux résidences basses à toit plat du lotissement de la rue (7 m, non reconnues comme immeubles)
for(const[i,c,v]of[[6201,[242,222,176],3],[6199,[240,190,160],0],[6198,[242,222,176],1],[6197,[238,206,176],0],[6196,[242,222,176],3],[6202,[242,222,176],0],[6204,[238,206,176],0],[6206,[188,112,98],0],[6165,[242,222,176],1],[6166,[188,112,98],0]])MAISONS[i]={c,v};
// ---------- clôtures relevées : segment le plus proche → style ; « rien » supprime un trait du plan contredit par la rue
const PRES=[// x, y, x, y, distance, style
 [240,15,282,-40,4.6,'rien'],[282,-40,323,-1,4.6,'rien'],[214,52,240,15,4,'rien'],
 [253,150,270,105,3,'cremevert'],[276,150,292,95,3,'cremevert'],[292,95,321,114,3,'cremevert'],[284,70,297,57,3,'cremevert'],[302,50,320,30,3,'cremevert'],[302,83,344,34,3,'cremevert'],
 [206,36,223,24,3,'cremenoir'],[225,19,235,8,3,'cremenoir'],[178,26,187,17,3,'cremenoir'],[164,0,186,28,3,'cremenoir'],[276,-54,300,-35,3,'cremenoir'],[308,-28,330,-7,3,'cremenoir'],[112,-81,136,-38,3,'cremenoir'],
 [-41,-43,-15,-57,2.5,'brique'],[-10,-60,-2,-68,2.5,'brique2'],[-78,-42,-66,-43,3,'cremenoir'],[-100,-39,-84,-37,3,'cremenoir'],
 [-262,49,-218,91,3,'creme'],[-269,54,-248,75,3,'beton'],[-276,31,-219,19,3,'lames'],[-262,20,-254,18,3,'lames'],[-233,14,-225,13,3,'lames'],[-176,3,-154,-12,3,'tyrol'],[-164,-15,-144,-31,3,'creme'],[-145,-21,-129,-28,3,'creme'],[25,-94,38,-131,3,'beton'],[43,-134,60,-146,3,'beton']];
const dSeg=(x,y,a,b,c,d)=>{const X=c-a,Y=d-b,t=Math.max(0,Math.min(1,((x-a)*X+(y-b)*Y)/(X*X+Y*Y)));return Math.hypot(x-a-X*t,y-b-Y*t)};
export function styleCl(x,y){if(Math.abs(x)>360||Math.abs(y)>190)return null;let b=null,m=1e9;for(const[a,c,d,e,r,s]of PRES){const q=dSeg(x,y,a,c,d,e);if(q<r&&q<m){m=q;b=s}}return b}
// traits ajoutés : palissade du chantier, mur du cimetière, grand mur crépi
export const AJOUTS=[[219.8,42.5,240.3,15.3,2.1,'palissade'],[240.3,15.3,281.9,-39.6,2.1,'palissade'],[281.9,-39.6,322,-1.9,2.1,'palissade'],
 [-203,104.5,-187,118.6,2.2,'beton'],[-185,120.4,-164,139,2.2,'beton'],[-216.5,20.2,-199,17.6,2,'tyrol'],[-199,17.6,-178,6,2,'tyrol']];
// ---------- bordures peintes en jaune et passages jaunes
export const jaune=(x,y,nx)=>nx<0?dSeg(x,y,146,-36,122,-68)<7||dSeg(x,y,122,-68,96,-116)<7:dSeg(x,y,114,-88,96,-116)<6;
export const passageJaune=(x,y)=>Math.hypot(x-149,y+30)<9;
// ---------- toits : le survol a rendu plates beaucoup de maisons à deux pans ; f = [genre, faîte, pente, angle, centre u, centre v, demi-longueur, demi-largeur]
export function deuxPans(P,h,ferme,pente){// ferme : direction imposée du faîtage, sinon la grande dimension
 let b=null;const n=P.length;for(let i=0;i<n;i++){const a=P[i],c=P[(i+1)%n],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<2)continue;const t=Math.atan2(c[1]-a[1],c[0]-a[0]),C=Math.cos(t),S=Math.sin(t);let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const[x,y]of P){const u=x*C+y*S,v=-x*S+y*C;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}const A=(u1-u0)*(v1-v0);if(!b||A<b.A)b={A,t,u0,u1,v0,v1}}
 if(!b)return null;let{t,u0,u1,v0,v1}=b,l=u1-u0,w=v1-v0;const tourne=ferme!==undefined?Math.abs(Math.sin(ferme-t))>.707:w>l;if(tourne){const q=t+Math.PI/2;[u0,u1,v0,v1]=[v0,v1,-u1,-u0];t=q;l=u1-u0;w=v1-v0}
 const V=w/2,s=Math.min(pente,3.6/V),eg=h;return{A:b.A,f:[1,+(eg+s*V).toFixed(2),s,t,(u0+u1)/2,(v0+v1)/2,l/2,V]}}
export const LONGS={6943:5.1,6938:5.3};
