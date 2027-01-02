// ---------- Figuras: personajes, criaturas y objetos en 3D de verdad ----------
// Cada figura es una lista de piezas redondeadas (cápsulas, conos, cajas, hojas y aros) colgadas de huesos.
// Todas las figuras del cuadro se dibujan juntas: una llamada por tipo de pieza. Nada se guarda en archivos.
// Ejes de una figura: mira hacia +z, arriba +y, su mano derecha queda en -x. Unidad: una casilla.
const MT = { piel: 0, tela: 1, cuero: 2, pelaje: 3, escama: 4, metal: 5, malla: 6, madera: 7, corteza: 8, roca: 9, hielo: 10, hueso: 11, lava: 12, brilla: 13, alma: 14, pluma: 15, musgo: 16, cabello: 17, jugo: 18, vidrio: 19, cara: 20, runa: 21, raya: 22, pan: 23, liso: 24, ojo: 25, boca: 26 };
const FIGB = 88; // bytes por pieza
const FIG = { mal: 0, p: [0, 1, 2, 3, 4].map(() => ({ n: 0, cap: 0, f: null, u: null })), n: 0, ini: [0, 0, 0, 0, 0], geo: null, gen: -1, buf: null };
function figCabe(q) { if (q.n < q.cap) return; const c = Math.max(128, q.cap * 2), b = new ArrayBuffer(c * FIGB); if (q.f) new Uint8Array(b).set(new Uint8Array(q.f.buffer)); q.f = new Float32Array(b); q.u = new Uint32Array(b); q.cap = c; }

// ----- Programas -----
const FIG_V = s => `#version 300 es
precision highp float;precision highp int;layout(location=0)in vec4 aP;layout(location=1)in vec4 i0;layout(location=2)in vec4 i1;layout(location=3)in vec4 i2;layout(location=4)in vec4 iP;layout(location=5)in vec4 iC;layout(location=6)in vec4 iD;layout(location=7)in vec4 iT;layout(location=8)in vec4 iM;layout(location=9)in vec2 iB;
uniform mat4 uVP;uniform int uTipo;uniform vec3 uHac;uniform vec3 uBo;uniform float uT;
out vec3 vW,vN,vO,vU;flat out vec4 vC,vD,vT,vM;
void main(){mat3 M=mat3(i0.xyz,i1.xyz,i2.xyz);vec3 T=vec3(i0.w,i1.w,i2.w),L=vec3(length(M[0]),length(M[1]),length(M[2])),p,n;
if(uTipo==0){float r=mix(iP.x,iP.y,aP.w);p=vec3(aP.x*r,aP.w*iP.z+aP.y*r*(iP.z>0.&&iM.x>16.5&&iM.x<17.5?.3:1.),aP.z*r);n=normalize(aP.xyz+vec3(0.,iP.z>0.?(iP.x-iP.y)/iP.z*(1.-abs(aP.y)):0.,0.));vU=iP.z>0.?vec3(aP.x,aP.w*2.-1.,aP.z):aP.xyz;if(iM.x>19.5&&iM.x<20.5){float k=iM.w/510.,q=max(-aP.y,0.),w=1.-k*q*q,S=1.-aP.y*aP.y;p.xz*=w;p.z+=.1*q*q;n=normalize(vec3(aP.x,aP.y*w-S*2.*k*q,aP.z));}}
else if(uTipo==1){float f=aP.w,t=aP.z,r=mix(iP.x,iP.y,t)*(f>2.5?0.:1.);bool a=f>.5;p=vec3(aP.x*r,t*iP.z,aP.y*r);if((int(iM.z+.5)&64)>0){float k=iM.y*1.7;p*=vec3(1.,1.+.16*sin(uT*13.+k)+.1*sin(uT*21.+k*2.),1.);p.xz+=vec2(sin(uT*9.+k),cos(uT*7.5+k*1.3))*.1*t*t*iP.z;}n=a?vec3(0.,t*2.-1.,0.):normalize(vec3(aP.x,(iP.x-iP.y)/max(iP.z,.001),aP.y));vU=vec3(aP.x,t*2.-1.,aP.y);}
else if(uTipo==2){vec3 x=aP.w<.5?vec3(1.,0.,0.):aP.w<1.5?vec3(0.,1.,0.):vec3(0.,0.,1.);vec3 q=aP.xyz*(1.-min(vec3(.9),iP.z/max(L,vec3(.001)))*(1.-x));vec2 k=mix(vec2(1.),iP.xy,q.y*.5+.5);p=vec3(q.x*k.x+iP.w*(q.y*.5+.5)*(q.y*.5+.5),q.y,q.z*k.y);n=x*aP.xyz;if(aP.w<.5)n.y=(1.-iP.x)*.5;else if(aP.w>1.5)n.y=(1.-iP.y)*.5;vU=aP.xyz;}
else if(uTipo==3){p=vec3(aP.x,aP.y,aP.x*aP.y);n=vec3(0.);vU=vec3(aP.x*2.-1.,aP.y*2.-1.,0.);}
else{float a=aP.x*iP.z,r=iP.x*mix(1.,iP.y,aP.x),c=cos(a),s=sin(a);p=vec3((1.+r*aP.y)*c,r*aP.z+iP.w*aP.x,(1.+r*aP.y)*s);n=vec3(aP.y*c,aP.z,aP.y*s);vU=vec3(aP.y,aP.x*2.-1.,aP.z);}
vec3 w=M*p+T;if(uTipo==3){n=cross(M[0]+aP.y*M[2],M[1]+aP.x*M[2]);n=normalize(n);w+=n*(iP.x*sin(aP.x*3.1416)+iP.y*sin(aP.y*3.1416));vO=vec3(aP.x*L.x,aP.y*L.y,0.);}
else{n=normalize(mat3(cross(M[1],M[2]),cross(M[2],M[0]),cross(M[0],M[1]))*n);vO=p*L;}
vW=w;vN=n;vC=iC;vD=iD;vT=iT;vM=iM;if(iM.x>24.5)vM.w=L.y/L.x;vec3 q=w;q.z-=(w.y-iB.x)*iB.y;gl_Position=uVP*vec4(q,1.);
${s === 's' ? 'if(iT.a<-.5)gl_Position=vec4(2.);' : `vec4 z=uVP*vec4(w+uHac*uBo.z,1.);gl_Position.z=z.z/z.w*gl_Position.w;`}
${s === 'b' ? `if(uTipo==3||iM.z>127.){gl_Position=vec4(2.,2.,2.,1.);return;}vec2 d=(uVP*vec4(n.x,n.y,n.z-n.y*iB.y,0.)).xy;float l=length(d);if(l>1e-5)gl_Position.xy+=d/l*uBo.xy*gl_Position.w;` : ''}}`;
const FIG_MAT = `
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float by(vec2 p){ivec2 i=ivec2(p)&3;int k=i.y*4+i.x;int B[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);return (float(B[k])+.5)/16.;}
float rui(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec2 celda(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 g=vec3(x,y,z),q=i+g;vec3 o=g+vec3(h3(q),h3(q+17.),h3(q+41.))*.8+.1-f;float d=dot(o,o);if(d<a){b=a;a=d;id=h3(q+5.);}else if(d<b)b=d;}return vec2(sqrt(b)-sqrt(a),id);}
`;
const FIG_F = `#version 300 es
precision highp float;precision highp int;in vec3 vW,vN,vO,vU;flat in vec4 vC,vD,vT,vM;out vec4 o;uniform vec3 uOj;uniform float uRet,uPx;uniform vec3 uVi;${GLSL_LUZ.replace('uniform float uSolA,uT,', 'uniform float uSolA;uniform highp float uT;uniform float ')}${FIG_MAT}
void main(){int m=int(vM.x+.5);float se=vM.y*.37;int fl=int(vM.z+.5)&63;vec3 g=floor(vO*uPx+.5),gp=g/uPx;float r=h3(g+se);if(vD.a>.004){float d=h3(floor(vW*13.))*.7+r*.3;if(d<vD.a)discard;}
vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 V=uRet>.5?uVi:normalize(uOj-vW);float nv=max(dot(n,V),0.);vec3 c=vC.rgb,c2=vD.rgb;float em=vC.a,sub=(r-.5)*.1,spec=0.,pul=16.,rim=.3,env=0.;vec3 add=vec3(0.);
if(fl==1)c=mix(c,c2,smoothstep(-.5,.75,vU.y+(r-.5)*.5));else if(fl==2)c=mix(c,c2,smoothstep(.15,.5,-n.y+(r-.5)*.25));else if(fl==3)c=mix(c,c2,smoothstep(.3,.6,n.y+(r-.5)*.4));else if(fl==4)c=mix(c,c2,step(.62,rui(vO*5.+se)));else if(fl==5)c=mix(c,c2,smoothstep(.1,.5,vU.z+(r-.5)*.3));
if(m==0){sub*=.5;rim=.36;}
else if(m==1){sub=(mod(g.x+g.y+g.z,2.)-.5)*.03+(rui(vec3(vO.x*9.,vO.y*1.6,vO.z*9.)+se)-.5)*.3;rim=.2;}
else if(m==2){sub=(rui(vO*11.+se)-.5)*.28+(r>.94?-.16:0.);spec=.14;}
else if(m==3){vec3 k=vec3(g.x,floor(g.y*.28+h3(vec3(g.xz,se))*3.),g.z);float q=h3(k);sub=(q-.5)*.44+(rui(vO*5.+se)-.5)*.18;rim=.42;}
else if(m==4){vec2 a=vec2(atan(vU.x,vU.z)*max(length(vO.xz),.06),vO.y)*11.;if(abs(vU.y)>.97&&vO.y==0.)a=vO.xz*11.;float f=floor(a.y);a.x+=mod(f,2.)*.5;vec2 q=fract(a)-vec2(.5,.15);float d=length(q*vec2(1.15,.9));sub=d>.52?-.34:.12-d*.3;sub+=(h3(vec3(floor(a),se))-.5)*.2;spec=.28;}
else if(m==5||m==21){float q=h3(vec3(floor(g.x*.5),g.y*.15,g.z*.5)+se);sub=(q-.5)*.1+(r>.965?-.12:0.);env=.75;spec=1.;pul=38.;rim=.22;}
else if(m==6){vec2 a=vec2(atan(vU.x,vU.z)*max(length(vO.xz),.06),vO.y)*17.;a.x+=mod(floor(a.y),2.)*.5;float d=length(fract(a)-.5);sub=d<.2?-.5:d<.42?.16:-.2;env=.35;spec=.5;}
else if(m==7){float q=h3(vec3(g.x,floor(g.y*.14+h3(vec3(g.xz,1.))*2.),g.z)+se);sub=(q-.5)*.28+(rui(vec3(vO.x*22.,vO.y*2.2,vO.z*22.)+se)>.7?-.16:0.);}
else if(m==8){float q=rui(vec3(vO.x*15.,vO.y*3.4,vO.z*15.)+se);sub=q>.6?-.36:(q-.3)*.5;}
else if(m==9||m==12){vec2 q=celda(gp*(m==9?4.2:6.2)+se);sub=(q.y-.5)*.3+(rui(vO*13.)-.5)*.16;if(m==9){if(q.x<.07)sub=-.4;}else{float k=1.-smoothstep(.02,.12,q.x);float la=.75+.25*sin(uT*2.6+vO.y*5.+se);add=c2*k*la*1.1;em=max(em,k*la);}}
else if(m==10){float q=rui(vec3(vO.x*3.+vO.y*2.,vO.y*1.5,vO.z*3.)+se);sub=(q-.45)*.5;float e=pow(1.-nv,2.2);add=vec3(.5,.75,.95)*e*.34+(r>.98?.2:0.);spec=.6;pul=30.;em=max(em,.08);}
else if(m==11){float q=rui(vec3(vO.x*16.,vO.y*3.,vO.z*16.)+se);sub=q>.76?-.1:(q-.4)*.16;rim=.26;spec=.1;}
else if(m==13){em=1.;float q=pow(nv,1.5);c=mix(c*.82,min(c*1.25+.16,vec3(1.)),q);sub=0.;}
else if(m==14){float e=pow(1.-nv,1.3);float ond=rui(vec3(vO.x*4.,vO.y*3.-uT*1.3,vO.z*4.)+se);if(by(gl_FragCoord.xy)>.64+e*.5+ond*.34)discard;em=max(em,.5);c=mix(c*.8,c*1.25+.08,e);sub=(ond-.5)*.3;}
else if(m==15){vec2 a=vec2(atan(vU.x,vU.z)*max(length(vO.xz),.06),vO.y)*vec2(8.,6.);if(length(vO.xz)<.001||vO.z==0.)a=vO.xy*vec2(12.,5.);float f=floor(a.y);a.x+=mod(f,2.)*.5;vec2 q=fract(a);float d=abs(q.x-.5);sub=(d<.07?.16:0.)+(q.y<.2+d*.7?-.3:.04)+(r-.5)*.1;}
else if(m==16){float q=rui(vO*8.+se)*.6+r*.4;sub=(q-.5)*.72;rim=.18;}
else if(m==17){float an=atan(vU.x,vU.z)*9.;float h=floor(an);float q=h3(vec3(h,3.,se)),f=fract(an);sub=(q-.5)*.26-.1*smoothstep(.3,.5,abs(f-.5))+(r-.5)*.05;spec=.14;rim=.3;}
else if(m==18){sub=(rui(vO*9.+se)-.5)*.26;spec=.75;pul=20.;rim=.34;}
else if(m==19){float li=step(vU.y,(vM.w/127.5-1.)+sin(uT*3.+vW.x*9.)*.03);c=mix(mix(c,vec3(.9,.97,1.),.55),c2,li);em=max(em,.3*li);add=vec3(pow(1.-nv,3.)*.5);spec=1.1;pul=50.;sub=0.;}
else if(m==20){sub*=.5;rim=.36;float x=vU.x*5.5,y=-vU.y*5.5,A=abs(x),p=0.;int t=int(vM.y+.5);if(t>15){t-=16;if(vU.z>-.1){float b=smoothstep(.9,1.7,y+.22*A-(A>3.?.9*(A-3.):0.))*(1.-.75*step(length(vec2(x*.7,y-2.35)),.5));c=mix(c,c2*.45+c*.35,b*(.3+.3*step(.45,r)));c2=c;}}if(vU.z>.05){
if(t==1)p=step(-2.1,y)*step(y,1.1);else if(t==2){for(int i=0;i<3;i++){float k=-.2+float(i)*2.1;if(abs(x-k+(y+1.)*.26)<.5)p=1.;}p*=step(-5.2,y)*step(y,4.6);}else if(t==3)p=step(.15,x+(r-.5)*.5);else if(t==4)p=step(abs(A-2.3),.62)*step(.4,y)+step(abs(A-2.3),.42)*step(y,-2.)*step(-4.4,y);
else if(t==5)p=step(.8,y)*step(y,1.7)*step(.3,A)+step(2.1,A)*step(2.3,y)*step(y,3.1);else if(t==6)p=step(A,.45)*step(y,-.6)*step(-5.,y)+step(abs(y+4.-A),.5)*step(A,1.9)+step(abs(y+2.3-A*.8),.42)*step(A,1.6);else if(t==7)p=step(A,2.2-(y+4.6)*.36)*step(y,1.4)+step(1.2,A)*step(abs(y+A*.55-1.1),1.1-A*.1);else if(t==8)p=step(length(vec2((A-2.3)/1.9,(y-.2)/1.8)),1.);}
if(vU.z>.1){float so=smoothstep(1.55,.5,length(vec2((A-2.2)*.8,y+.35)));c*=1.-.09*so;}c=mix(c,c2,clamp(p,0.,1.)*.88);if(vU.z>.15)c=mix(c,vec3(.9,.38,.32),.3*smoothstep(1.5,.2,length(vec2((A-3.35)*.85,y-2.))));}
else if(m==22){float q=step(.5,fract(vO.x*3.2+.25));c=mix(c,c2,q);sub=(mod(g.x+g.y,2.)-.5)*.07+(rui(vO*4.+se)-.5)*.2;}
else if(m==23){float q=rui(vO*7.+se);sub=(q-.5)*.34+(n.y>.5?.1:-.05);if(r>.95)sub+=.2;rim=.2;}
else if(m==24){sub=(r-.5)*.05;rim=.15;spec=.12;}
else if(m==25){int st=int(vM.y+.5);bool fe=(st&1)>0,br=(st&4)>0,en=(st&8)>0;float sd=(st&2)>0?1.:-1.,X=vU.x*sd,Y=vU.y;rim=0.;sub=0.;if(vU.z<0.)discard;
float yu=(fe?.66:.58)-.46*pow(abs(X-.12),2.3),yl=-.84+.5*pow(abs(X),2.3);if(en)yu-=.34*clamp(.55-X,0.,1.5);float th=(fe?.27:.2)*(1.05-.45*abs(X-.25));bool cer=vM.w<.55;
if(cer){if(abs(Y)>.8)discard;c=c2;}
else if(Y>yu){float w=fe&&X>.55?.16*(X-.55)*3.:0.;if(Y>yu+th+w||(abs(X)>.9&&!fe))discard;c=c2;}
else if(Y<yl||abs(X)>.9){if(fe||Y<yl-.14||abs(X)>.9||abs(X)>.62)discard;c=c2*.8+.2*vec3(.8,.5,.4);}
else{vec2 q=vec2((X+.07)*.84,Y+.05);float R=length(q);vec3 iri=c;
if(br){c=mix(vec3(.05,.02,.05),iri*1.25,smoothstep(.62,.2,R));em=smoothstep(.7,.1,R);if(R<.16){c=vec3(1.);em=1.;}}
else{c=mix(vec3(.99,.97,.95),vec3(.74,.76,.86),smoothstep(-.1,.6,Y-yu+.55));if(R<.6){c=iri*mix(1.35,.5,smoothstep(-.55,.4,q.y));if(R>.49)c=iri*.32;if(R<.27)c=vec3(.05,.03,.06);}
if(length((vU.xy-vec2(-.2,.24))*vec2(.86,1.))<.19)c=vec3(1.);else if(length(vU.xy-vec2(.2,-.34))<.1)c=mix(c,vec3(1.),.75);em=.3;}}}
else if(m==26){float op=clamp((vM.w-.52)/.8,0.,1.),X=vU.x,Y=vU.y;bool fe=vM.y>.5;rim=0.;sub=0.;if(vU.z<0.)discard;
if(op<.06){float yc=-.25+.62*X*X,d=Y-yc;if(fe){if(abs(X)>.8||d>.5*(1.-X*X)*(.75+.25*cos(X*7.))||d<-.75*(1.-X*X*1.4))discard;c=abs(d)<.13?c2:d<-.35?c*1.12:c;}else{if(abs(X)>.86||abs(d)>.24*(1.15-abs(X)))discard;c=c2;}}
else{float R=length(vec2(X*1.04,Y*1.02));if(R>1.||Y>.62)discard;if(R>.84||Y>.5)c=fe?c:c2;else if(Y>.2)c=vec3(.97,.94,.88);else if(length(vec2(X*1.1,Y+.72))<.5)c=vec3(.84,.36,.36);else c=vec3(.25,.05,.08);}}
if(m==21){vec2 a=vec2(atan(vU.x,vU.z)*.1+vO.x,vO.y)*vec2(7.,6.);a.x=vO.x*9.;vec2 k=fract(a);float id=h3(vec3(floor(a.y),se,3.));float q=step(abs(vO.x),.016)*step(.12,k.y)*step(k.y,.88);float di=id<.35?abs(vO.x*9.-(k.y-.5)*.9):id<.7?abs(vO.x*9.+(k.y-.55)*.9):abs(abs(vO.x*9.)-(.7-k.y)*.9);q=max(q,step(di,.13)*step(.3,k.y)*step(k.y,.8)*step(abs(vO.x),.06));q*=.75+.25*sin(uT*2.+vO.y*4.);add+=c2*q*1.3;em=max(em,q);}
c*=clamp(1.+sub,.3,1.6);
float s=uRet>.5?1.:sombraEn(vW+n*.09),d=dot(n,uSol),nu=uRet>.5?1.:1.-uNub*texture(tNub,(vW.xz+vec2(uT*.55,uT*.25))/24.).a;float ba=smoothstep(-.12,.2,d)*.5+smoothstep(.32,.58,d)*.5;if(m==20||m>24){s=mix(1.,s,.4);ba=mix(1.,ba,.68);}
vec3 l;{float k=uSolA*ba*1.24*s*nu+(1.-uSolA)*(.84+.22*n.y);vec3 lm=uRet>.5?vec3(0.):texture(tLM,(vW.xz-uLM.xy)*uLM.zw).rgb*2.;l=uAmb*k+lm*(.72+.28*max(n.y,nv))+uRay;}
if(env>0.){vec3 R=reflect(-V,n);float q=R.y*.5+.5;c*=mix(1.,.74+.78*smoothstep(.3,.85,q),env);}
vec3 f=c*l;f+=(l*.55+.12*uAmb)*spec*pow(max(dot(reflect(-normalize(uSol+vec3(0.,.25,.35)),n),V),0.),pul)*(.45+.55*s);f+=c*(uAmb*.5+.1)*pow(1.-nv,2.6)*rim*(.6+.6*max(n.y,0.));
f=mix(f,c*1.18,clamp(em,0.,1.));f+=add;f=mix(f,vT.rgb,vT.a);if(vD.a>.004){float d2=h3(floor(vW*13.))*.7+r*.3;if(d2<vD.a+.07)f=vec3(.55,1.,.9);}
o=vec4(uRet>.5?f:hondo(f,vW.y),1.);}`;
const FIG_FB = `#version 300 es
precision highp float;precision highp int;in vec3 vW,vN,vO,vU;flat in vec4 vC,vD,vT,vM;out vec4 o;uniform float uRet,uPx;${GLSL_LUZ.replace('uniform float uSolA,uT,', 'uniform float uSolA;uniform highp float uT;uniform float ')}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
void main(){int m=int(vM.x+.5);if(m==14)discard;if(vD.a>.004&&h3(floor(vW*13.))*.7+h3(floor(vO*uPx+.5)+vM.y*.37)*.3<vD.a)discard;vec3 c=vC.rgb*.17+vec3(.045,.03,.045);if(m==13||vC.a>.5)c=vC.rgb*.5;if(uRet<.5){vec3 lm=texture(tLM,(vW.xz-uLM.xy)*uLM.zw).rgb;c*=clamp(uAmb+lm,.35,1.1);c=hondo(c,vW.y);}o=vec4(mix(c,vT.rgb*.6,vT.a*.7),1.);}`;
SH.fig = [FIG_V(''), FIG_F]; SH.figB = [FIG_V('b'), FIG_FB]; SH.figS = [FIG_V('s'), `#version 300 es
precision highp float;precision highp int;in vec3 vW,vN,vO,vU;flat in vec4 vC,vD,vT,vM;void main(){if(vD.a>.5||vM.x>12.5&&vM.x<14.5)discard;}`];

// ----- Mallas de las cinco piezas, en dos finuras -----
function figGeo() {
  const g = V3.gl, v = [], ix = [], R = []; const add = f => { const b = v.length / 4, i0 = ix.length; f((...q) => v.push(...q), (...q) => { for (const i of q) ix.push(b + i); }); return [i0, ix.length - i0]; };
  for (const [S, K] of [[9, 3], [14, 4], [26, 9]]) {
    const r = []; // cápsula: dos medias esferas
    r.push(add((P, I) => { const n = S + 1; for (let h = 0; h < 2; h++) for (let k = 0; k <= K; k++) { const e = h ? k / K * Math.PI / 2 : (k / K - 1) * Math.PI / 2; for (let i = 0; i <= S; i++) { const a = i / S * TAU; P(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e), h); } } const F = 2 * (K + 1); for (let k = 0; k < F - 1; k++) for (let i = 0; i < S; i++) { const a = k * n + i; I(a, a + n, a + 1, a + 1, a + n, a + n + 1); } }));
    r.push(add((P, I) => { for (let t = 0; t < 2; t++) for (let i = 0; i <= S; i++) { const a = i / S * TAU; P(Math.cos(a), Math.sin(a), t, 0); } const n = S + 1; for (let i = 0; i < S; i++) I(i, i + n, i + 1, i + 1, i + n, i + n + 1); for (let t = 0; t < 2; t++) { const b = 2 * n + t * (n + 1); for (let i = 0; i <= S; i++) { const a = i / S * TAU; P(Math.cos(a), Math.sin(a), t, 1); } P(0, 0, t, 3); for (let i = 0; i < S; i++) t ? I(b + i, b + n, b + i + 1) : I(b + i, b + i + 1, b + n); } }));
    r.push(add((P, I) => { const id = {}; let n = 0; for (let ax = 0; ax < 3; ax++) for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) { P(x, y, z, ax); id[ax + '_' + x + y + z] = n++; } const q = (ax, s) => id[ax + '_' + s[0] + s[1] + s[2]], cuad = (a, b, c, d, N) => { I(a, b, c, a, c, d); }; const pos = []; // caras, cantos y esquinas, orientadas hacia fuera
      const tri = (A, B, C) => { const p = A.s.map((_, i) => A.p[i]), u = [0, 1, 2].map(i => B.p[i] - p[i]), w = [0, 1, 2].map(i => C.p[i] - p[i]), N = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], o = [0, 1, 2].reduce((a, i) => a + N[i] * (A.p[i] + B.p[i] + C.p[i]), 0); o > 0 ? I(A.i, B.i, C.i) : I(A.i, C.i, B.i); }; const V = (ax, s) => ({ s, i: q(ax, s), p: s.map((k, i) => i === ax ? k : k * .8) });
      for (let ax = 0; ax < 3; ax++) { const [b, c] = [(ax + 1) % 3, (ax + 2) % 3]; for (const k of [-1, 1]) { const m = (x, y) => { const s = [0, 0, 0]; s[ax] = k; s[b] = x; s[c] = y; return V(ax, s); }, A = m(-1, -1), B = m(1, -1), C = m(1, 1), D = m(-1, 1); tri(A, B, C); tri(A, C, D); } for (const x of [-1, 1]) for (const y of [-1, 1]) { const m = (e, z) => { const s = [0, 0, 0]; s[ax] = z; s[b] = x; s[c] = y; return V(e, s); }, A = m(b, -1), B = m(b, 1), C = m(c, 1), D = m(c, -1); tri(A, B, C); tri(A, C, D); } } for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) { const s = [x, y, z]; tri(V(0, s), V(1, s), V(2, s)); } }));
    r.push(add((P, I) => { const N = Math.max(3, K + 1), n = N + 1; for (let b = 0; b <= N; b++) for (let a = 0; a <= N; a++) P(a / N, b / N, 0, 0); for (let b = 0; b < N; b++) for (let a = 0; a < N; a++) { const i = b * n + a; I(i, i + 1, i + n, i + 1, i + n + 1, i + n); } }));
    r.push(add((P, I) => { const A = S + 5, B = Math.max(6, K * 2), n = B + 1; for (let i = 0; i <= A; i++) for (let k = 0; k <= B; k++) { const t = k / B * TAU; P(i / A, Math.cos(t), Math.sin(t), 0); } for (let i = 0; i < A; i++) for (let k = 0; k < B; k++) { const a = i * n + k; I(a, a + 1, a + n, a + 1, a + n + 1, a + n); } }));
    R.push(r);
  }
  g.bindVertexArray(null); const vb = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, vb); g.bufferData(g.ARRAY_BUFFER, new Float32Array(v), g.STATIC_DRAW); const ib = g.createBuffer(); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, ib); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), g.STATIC_DRAW); FIG.geo = { vb, ib, R }; FIG.gen = V3.gen; FIG.buf = g.createBuffer(); FIG.va = g.createVertexArray(); g.bindVertexArray(FIG.va); g.bindBuffer(g.ARRAY_BUFFER, vb); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 4, g.FLOAT, false, 0, 0); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, ib); for (let i = 1; i < 10; i++) { g.enableVertexAttribArray(i); g.vertexAttribDivisor(i, 1); } g.bindVertexArray(null);
}
const figLimpia = () => { for (const q of FIG.p) q.n = 0; FIG.n = 0; };
function figSube() { const g = V3.gl; if (!FIG.geo || FIG.gen !== V3.gen) figGeo(); let n = 0; for (let i = 0; i < 5; i++) { FIG.ini[i] = n; n += FIG.p[i].n; } FIG.n = n; if (!n) return; g.bindBuffer(g.ARRAY_BUFFER, FIG.buf); g.bufferData(g.ARRAY_BUFFER, n * FIGB, g.STREAM_DRAW); for (let i = 0; i < 5; i++) { const q = FIG.p[i]; if (q.n) g.bufferSubData(g.ARRAY_BUFFER, FIG.ini[i] * FIGB, new Uint8Array(q.f.buffer, 0, q.n * FIGB)); } }
function figDraw(u, fin, cul) { // cul: 0 caras de frente, 1 caras de atrás (contorno), 2 todas
  const g = V3.gl; if (!FIG.n) return; g.bindVertexArray(FIG.va); g.bindBuffer(g.ARRAY_BUFFER, FIG.buf); for (let i = 0; i < 5; i++) { const q = FIG.p[i]; if (!q.n || i === 3 && cul === 1) continue; if (i === 3 || cul === 2) g.disable(g.CULL_FACE); else { g.enable(g.CULL_FACE); g.cullFace(cul ? g.FRONT : g.BACK); } const o = FIG.ini[i] * FIGB; for (let k = 0; k < 4; k++) g.vertexAttribPointer(1 + k, 4, g.FLOAT, false, FIGB, o + k * 16); for (let k = 0; k < 3; k++) g.vertexAttribPointer(5 + k, 4, g.UNSIGNED_BYTE, true, FIGB, o + 64 + k * 4); g.vertexAttribPointer(8, 4, g.UNSIGNED_BYTE, false, FIGB, o + 76); g.vertexAttribPointer(9, 2, g.FLOAT, false, FIGB, o + 80); g.uniform1i(u.uTipo, i); const [a, n] = FIG.geo.R[fin][i]; g.drawElementsInstanced(g.TRIANGLES, n, g.UNSIGNED_SHORT, a * 2, q.n); } g.disable(g.CULL_FACE); g.bindVertexArray(V3.va);
}

// ----- Matrices 3x4 por columnas: x, y, z, sitio -----
const mPor = (o, oi, a, ai, b, bi) => { const a0 = a[ai], a1 = a[ai + 1], a2 = a[ai + 2], a3 = a[ai + 3], a4 = a[ai + 4], a5 = a[ai + 5], a6 = a[ai + 6], a7 = a[ai + 7], a8 = a[ai + 8]; for (let k = 0; k < 9; k += 3) { const x = b[bi + k], y = b[bi + k + 1], z = b[bi + k + 2]; o[oi + k] = a0 * x + a3 * y + a6 * z; o[oi + k + 1] = a1 * x + a4 * y + a7 * z; o[oi + k + 2] = a2 * x + a5 * y + a8 * z; } const x = b[bi + 9], y = b[bi + 10], z = b[bi + 11]; o[oi + 9] = a0 * x + a3 * y + a6 * z + a[ai + 9]; o[oi + 10] = a1 * x + a4 * y + a7 * z + a[ai + 10]; o[oi + 11] = a2 * x + a5 * y + a8 * z + a[ai + 11]; };
// giro: primero z, luego x, luego y (cabecear y luego mirar a un lado)
const mGira = (o, i, rx, ry, rz, x, y, z, s = 1) => { const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rz), f = Math.sin(rz); o[i] = (c * e + d * b * f) * s; o[i + 1] = a * f * s; o[i + 2] = (c * b * f - d * e) * s; o[i + 3] = (d * b * e - c * f) * s; o[i + 4] = a * e * s; o[i + 5] = (d * f + c * b * e) * s; o[i + 6] = d * a * s; o[i + 7] = -b * s; o[i + 8] = c * a * s; o[i + 9] = x; o[i + 10] = y; o[i + 11] = z; };
const _mt = new Float64Array(24);
const hueso3 = (B, i, p, rx, ry, rz, x, y, z, s) => { mGira(_mt, 0, rx, ry, rz, x, y, z, s); mPor(B, i * 12, B, p * 12, _mt, 0); };
// hueso cuyo eje y va de A a B, con z hacia N
function ejeY(B, i, ax, ay, az, bx, by, bz, nx, ny, nz) { let yx = bx - ax, yy = by - ay, yz = bz - az, l = Math.sqrt(yx * yx + yy * yy + yz * yz) || 1e-6; yx /= l; yy /= l; yz /= l; let xx = yy * nz - yz * ny, xy = yz * nx - yx * nz, xz = yx * ny - yy * nx, k = Math.sqrt(xx * xx + xy * xy + xz * xz); if (k < 1e-4) { xx = yy; xy = -yx; xz = 0; k = Math.sqrt(xx * xx + xy * xy); if (k < 1e-4) { xx = 1; xy = 0; k = 1; } } xx /= k; xy /= k; xz /= k; const o = i * 12; B[o] = xx; B[o + 1] = xy; B[o + 2] = xz; B[o + 3] = yx; B[o + 4] = yy; B[o + 5] = yz; B[o + 6] = xy * yz - xz * yy; B[o + 7] = xz * yx - xx * yz; B[o + 8] = xx * yy - xy * yx; B[o + 9] = ax; B[o + 10] = ay; B[o + 11] = az; }

// ----- Modelo de piezas -----
const _cu = new Map(); // color -> 0xBBGGRR
const colU = s => { if (typeof s === 'number') return s; let v = _cu.get(s); if (v === undefined) { const c = color3(s); _cu.set(s, v = c[2] << 16 | c[1] << 8 | c[0]); } return v; };
const MGR = { caida: 1, abajo: 2, arriba: 3, mancha: 4, frente: 5 };
class Mol {
  constructor() { this.hu = []; this.ti = []; this.Lm = []; this.Lq = []; this.Lc = []; this.h0 = 0; this.pila = null; this.M = null; this.sem = 1; this.def = {}; }
  h(i) { this.h0 = i; return this; }
  // transforma lo de dentro: {x,y,z,rx,ry,rz,s,sx,sy,sz}
  en(o, f) { const a = new Float64Array(12), v = this.M; mGira(a, 0, o.rx || 0, o.ry || 0, o.rz || 0, o.x || 0, o.y || 0, o.z || 0, 1); for (const [k, i] of [['sx', 0], ['sy', 3], ['sz', 6]]) { const s = (o[k] === undefined ? 1 : o[k]) * (o.s || 1); a[i] *= s; a[i + 1] *= s; a[i + 2] *= s; } if (v) { const r = new Float64Array(12); mPor(r, 0, v, 0, a, 0); this.M = r; } else this.M = a; f(this); this.M = v; return this; }
  esp(f) { f(1); this.en({ sx: -1 }, () => f(-1)); return this; } // lo mismo a los dos lados
  // pieza suelta: tipo, matriz local, parámetros, color, material, opciones { c2, g (degradado), e (brillo), k (nivel), sb (sin borde) }
  pon(t, a, p, col, mat, o) {
    let L = a; if (this.M) { L = new Float64Array(12); mPor(L, 0, this.M, 0, a, 0); } if (t !== 3) { const d = (L[1] * L[5] - L[2] * L[4]) * L[6] + (L[2] * L[3] - L[0] * L[5]) * L[7] + (L[0] * L[4] - L[1] * L[3]) * L[8]; if (d < 0) { L[0] = -L[0]; L[1] = -L[1]; L[2] = -L[2]; } } const k = this.M ? Math.cbrt(Math.abs((this.M[1] * this.M[5] - this.M[2] * this.M[4]) * this.M[6] + (this.M[2] * this.M[3] - this.M[0] * this.M[5]) * this.M[7] + (this.M[0] * this.M[4] - this.M[1] * this.M[3]) * this.M[8])) : 1;
    o = o || this.def; this.hu.push(this.h0); this.ti.push(t); for (let i = 0; i < 12; i++) this.Lm.push(L[i]); if (t === 2) p = [p[0], p[1], p[2] * k, p[3]]; else if (t === 3) p = [p[0] * k, p[1] * k, 0, 0]; this.Lq.push(p[0], p[1], p[2], p[3]); this.sem = this.sem * 1.37 % 97 + 1; const e = o.e ? Math.min(255, o.e * 255 | 0) : 0; this.Lc.push((colU(col) | e << 24) >>> 0, colU(o.c2 || col), (mat | ((o.p === undefined ? this.sem | 0 : o.p) << 8) | ((o.g ? MGR[o.g] : 0) | (o.sb ? 128 : 0) | (o.f ? 64 : 0)) << 16 | (o.k === undefined ? 128 : Math.max(0, Math.min(255, o.k * 127.5 + 127.5 | 0))) << 24) >>> 0); return this;
  }
  // elipsoide
  b(x, y, z, rx, ry, rz, col, mat = 0, o) { const a = new Float64Array(12); mGira(a, 0, o && o.rx || 0, o && o.ry || 0, o && o.rz || 0, x, y, z, 1); for (let i = 0; i < 3; i++) { a[i] *= rx; a[3 + i] *= ry; a[6 + i] *= rz; } return this.pon(0, a, [1, 1, 0, 0], col, mat, o); }
  _e(ax, ay, az, bx, by, bz, o) { const a = new Float64Array(12), n = o && o.n || [0, 0, 1]; ejeY(a, 0, ax, ay, az, bx, by, bz, n[0], n[1], n[2]); if (o && o.ax) for (let i = 0; i < 3; i++) a[i] *= o.ax; if (o && o.az) for (let i = 0; i < 3; i++) a[6 + i] *= o.az; return [a, Math.hypot(bx - ax, by - ay, bz - az)]; }
  // tubo redondeado de A a B
  t(ax, ay, az, bx, by, bz, r0, r1, col, mat = 0, o) { const [a, l] = this._e(ax, ay, az, bx, by, bz, o); return this.pon(0, a, [r0, r1, l, 0], col, mat, o); }
  // tira de tubos por varios puntos [x,y,z,r]
  ts(P, col, mat, o) { for (let i = 0; i + 1 < P.length; i++) this.t(P[i][0], P[i][1], P[i][2], P[i + 1][0], P[i + 1][1], P[i + 1][2], P[i][3], P[i + 1][3], col, mat, o); return this; }
  // cono o cilindro de tapas planas
  k(ax, ay, az, bx, by, bz, r0, r1, col, mat = 0, o) { const [a, l] = this._e(ax, ay, az, bx, by, bz, o); return this.pon(1, a, [r0, r1, l, 0], col, mat, o); }
  // caja con cantos: centro, medidas completas; o.tx/o.tz: cuánto queda arriba; o.bi: canto
  c(x, y, z, w, h, d, col, mat = 0, o = {}) { const a = new Float64Array(12); mGira(a, 0, o.rx || 0, o.ry || 0, o.rz || 0, x, y, z, 1); for (let i = 0; i < 3; i++) { a[i] *= w / 2; a[3 + i] *= h / 2; a[6 + i] *= d / 2; } return this.pon(2, a, [o.tx === undefined ? 1 : o.tx, o.tz === undefined ? 1 : o.tz, o.bi === undefined ? Math.min(w, h, d) * .22 : o.bi, o.cu || 0], col, mat, o); }
  // hoja de cuatro esquinas: a, b (junto a a), c (frente a a), d
  s(A, B, D, C, col, mat = 1, o = {}) { const a = new Float64Array(12); for (let i = 0; i < 3; i++) { a[i] = B[i] - A[i]; a[3 + i] = D[i] - A[i]; a[6 + i] = A[i] - B[i] - D[i] + C[i]; a[9 + i] = A[i]; } return this.pon(3, a, [o.ba || 0, o.bb || 0, 0, 0], col, mat, o); }
  // aro o cuerno: centro, radio, grosor; o: rx,ry,rz giro; arc: cuánto da la vuelta; fin: grosor al final; sube: hélice
  a(x, y, z, R, r, col, mat = 0, o = {}) { const a = new Float64Array(12); mGira(a, 0, o.rx || 0, o.ry || 0, o.rz || 0, x, y, z, R); if (o.sy) for (let i = 3; i < 6; i++) a[i] *= o.sy; if (o.sx) for (let i = 0; i < 3; i++) a[i] *= o.sx; if (o.sz) for (let i = 6; i < 9; i++) a[i] *= o.sz; return this.pon(4, a, [r / R, o.fin === undefined ? 1 : o.fin, o.arc === undefined ? TAU : o.arc, (o.sube || 0) / R], col, mat, o); }
  // cuerno curvo por puntos: fino al final
  cuerno(P, r, col, mat = MT.hueso, o) { const C = catmull3(P, 3); const n = C.length - 1; for (let i = 0; i < n; i++) this.t(...C[i], ...C[i + 1], r * (1 - i / n * .88), r * (1 - (i + 1) / n * .88), col, mat, o); return this; }
  // mete otro modelo entero en el hueso de ahora
  mete(md, o) { const f = () => { for (let i = 0; i < md.n; i++) { const a = new Float64Array(12); for (let k = 0; k < 12; k++) a[k] = md.m[i * 12 + k]; const p = [md.q[i * 4], md.q[i * 4 + 1], md.q[i * 4 + 2], md.q[i * 4 + 3]], t = md.ti[i]; this.pon(t, a, p, 0, 0, {}); const c = this.Lc.length - 3; this.Lc[c] = md.c[i * 3]; this.Lc[c + 1] = md.c[i * 3 + 1]; this.Lc[c + 2] = md.c[i * 3 + 2]; } }; o ? this.en(o, f) : f(); return this; }
  fin() { const n = this.ti.length; return { n, hu: Uint8Array.from(this.hu), ti: Uint8Array.from(this.ti), m: Float32Array.from(this.Lm), q: Float32Array.from(this.Lq), c: Uint32Array.from(this.Lc) }; }
}
function catmull3(P, k) { const o = [], n = P.length; for (let i = 0; i < n - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n - 1, i + 2)]; for (let q = 0; q < k; q++) { const t = q / k, t2 = t * t, t3 = t2 * t; o.push(b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } } o.push(P[n - 1]); return o; }

// ----- Poner una figura en el cuadro -----
// md: modelo; B: huesos ya en el mundo; e: { base, inc, ti (0xAABBGGRR), dis (0..1), lim }
const _hv = new Uint8Array(96);
function figura(md, B, nb, base, inc, ti = 0, dis = 0, esc = 1) {
  const { n, hu, ti: T, m, q, c } = md, D = (Math.min(255, dis * 255 | 0) << 24) >>> 0; for (let i = 0; i < nb; i++) { const o = i * 12; _hv[i] = Math.abs(B[o + 3]) + Math.abs(B[o + 4]) + Math.abs(B[o + 5]) > 1e-3 ? 1 : 0; }
  for (let i = 0; i < n; i++) {
    const h = hu[i]; if (!_hv[h]) continue; const Q = FIG.p[T[i]]; if (Q.n >= Q.cap) figCabe(Q); const f = Q.f, u = Q.u, o = Q.n++ * 22, b = h * 12, l = i * 12, a0 = B[b], a1 = B[b + 1], a2 = B[b + 2], a3 = B[b + 3], a4 = B[b + 4], a5 = B[b + 5], a6 = B[b + 6], a7 = B[b + 7], a8 = B[b + 8];
    let x = m[l], y = m[l + 1], z = m[l + 2]; f[o] = a0 * x + a3 * y + a6 * z; f[o + 1] = a1 * x + a4 * y + a7 * z; f[o + 2] = a2 * x + a5 * y + a8 * z; x = m[l + 3]; y = m[l + 4]; z = m[l + 5]; f[o + 4] = a0 * x + a3 * y + a6 * z; f[o + 5] = a1 * x + a4 * y + a7 * z; f[o + 6] = a2 * x + a5 * y + a8 * z; x = m[l + 6]; y = m[l + 7]; z = m[l + 8]; f[o + 8] = a0 * x + a3 * y + a6 * z; f[o + 9] = a1 * x + a4 * y + a7 * z; f[o + 10] = a2 * x + a5 * y + a8 * z; x = m[l + 9]; y = m[l + 10]; z = m[l + 11]; f[o + 3] = a0 * x + a3 * y + a6 * z + B[b + 9]; f[o + 7] = a1 * x + a4 * y + a7 * z + B[b + 10]; f[o + 11] = a2 * x + a5 * y + a8 * z + B[b + 11];
    const k = i * 4; f[o + 12] = q[k]; f[o + 13] = q[k + 1]; f[o + 14] = q[k + 2]; f[o + 15] = q[k + 3]; if (esc !== 1) { if (T[i] === 2) f[o + 14] *= esc; else if (T[i] === 3) { f[o + 12] *= esc; f[o + 13] *= esc; } } const w = i * 3; u[o + 16] = c[w]; u[o + 17] = (c[w + 1] & 0xffffff | D) >>> 0; u[o + 18] = ti; u[o + 19] = c[w + 2]; f[o + 20] = base; f[o + 21] = inc;
  }
}
// tinte empacado desde un color y una fuerza
const tinteU = (c, a) => (colU(c) & 0xffffff | (Math.min(255, a * 255 | 0) << 24)) >>> 0;

// ----- Retratos: una figura sola en un lienzo, para la mochila, el bestiario y el editor -----
const RET = { f: null, t: null, d: null, w: 0, h: 0, gen: -1, px: null, falla: 0 };
function figGL() { if (FIG.mal) return false; if (V3.gl && !V3.perdido) return true; if (V3.gl || RET.falla) return false; try { if (inicia3()) return true; } catch (e) { console.error(e); } RET.falla = 1; V3.gl = null; return false; }
// pinta(): mete las figuras en el cuadro. o: { w, h, alto (casillas que caben), y (centro), x, inc (cabeceo de la cámara), ss, bor }
function retPrep(W2, H2) { const g = V3.gl; if (RET.gen !== V3.gen || RET.w < W2 || RET.h < H2) { if (RET.gen === V3.gen) { g.deleteFramebuffer(RET.f); g.deleteTexture(RET.t); g.deleteRenderbuffer(RET.d); } RET.gen = V3.gen; RET.w = Math.max(W2, RET.w, 256); RET.h = Math.max(H2, RET.h, 256); g.activeTexture(g.TEXTURE0); RET.t = texN(g.NEAREST, g.CLAMP_TO_EDGE); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, RET.w, RET.h, 0, g.RGBA, g.UNSIGNED_BYTE, null); RET.f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, RET.f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, RET.t, 0); RET.d = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, RET.d); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT24, RET.w, RET.h); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, RET.d); }
  if (!V3.smT) mapaSombra(1024); g.bindFramebuffer(g.FRAMEBUFFER, RET.f); g.viewport(0, 0, W2, H2); g.disable(g.SCISSOR_TEST); g.disable(g.BLEND); g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL); g.depthMask(true); g.clearColor(0, 0, 0, 0); g.clearDepth(1); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); for (const q of [1, 2]) { g.activeTexture(g.TEXTURE0 + q); g.bindTexture(g.TEXTURE_2D, V3.neg); } g.activeTexture(g.TEXTURE3); g.bindTexture(g.TEXTURE_2D, V3.smT); g.activeTexture(g.TEXTURE0); }
function retPinta(pinta, o, vx, vy) { const g = V3.gl, ss = o.ss || 2, W2 = o.w * ss, H2 = o.h * ss, G0 = FIG.p; FIG.p = RET.p || (RET.p = [0, 1, 2, 3, 4].map(() => ({ n: 0, cap: 0, f: null, u: null }))); figLimpia(); try { pinta(); figSube(); } finally { FIG.p = G0; } const P1 = FIG.p; FIG.p = RET.p; g.viewport(vx, vy, W2, H2);
  const inc = o.inc === undefined ? .34 : o.inc, al = o.alto / 2, an = al * o.w / o.h, c = [o.x || 0, o.y === undefined ? o.alto * .5 : o.y, 0], s = Math.sin(inc), k = Math.cos(inc), VP = M4.por(M4.orto(an, al, .1, 60), M4.mira([c[0], c[1] + s * 30, c[2] + k * 30], c, [0, 1, 0])), sl = [-.5, .8, .62], ll = Math.hypot(...sl);
  for (const n of ['figB', 'fig']) { const u = V3.pr[n], b = n === 'figB'; g.useProgram(u.p); g.uniformMatrix4fv(u.uVP, false, VP); if (u.uAmb) g.uniform3f(u.uAmb, .95, .935, .92); if (u.uSol) g.uniform3f(u.uSol, sl[0] / ll, sl[1] / ll, sl[2] / ll); g.uniform1f(u.uSolA, .58); g.uniform1f(u.uT, o.t || .8); g.uniform1f(u.uNub, 0); g.uniform1f(u.uRay, 0); g.uniform4f(u.uLM, 0, 0, 1, 1); if (u.uVac) g.uniform4f(u.uVac, 0, 0, 0, 0); g.uniform1f(u.uSMt, 0); g.uniform1f(u.uRet, 1); if (u.uVi) g.uniform3f(u.uVi, 0, s, k); if (u.uOj) g.uniform3f(u.uOj, 0, s * 30, k * 30); g.uniform1f(u.uPx, o.px || 30); g.uniform3f(u.uHac, 0, s, k); const bo = (o.bor === undefined ? 1.3 : o.bor) * ss; g.uniform3f(u.uBo, bo * 2 / W2, bo * 2 / H2, b ? -(o.pro === undefined ? .09 : o.pro) : 0); figDraw(u, 2, b ? 1 : 0); }
  figLimpia(); FIG.p = P1; FIG.n = 0; }
function retLee(W2, H2) { const g = V3.gl, N = W2 * H2 * 4; if (!RET.px || RET.px.length < N) RET.px = new Uint8Array(N); g.pixelStorei(g.PACK_ALIGNMENT, 1); g.readPixels(0, 0, W2, H2, g.RGBA, g.UNSIGNED_BYTE, RET.px); g.bindFramebuffer(g.FRAMEBUFFER, null); return !g.isContextLost(); }
// baja el dibujo a su tamaño y lo voltea
function retSaca(o, vx, vy, W3, ss) { const q = o.cv || lienzo(o.w, o.h), x = q.getContext('2d'), im = x.createImageData(o.w, o.h), d = im.data, P = RET.px, n2 = ss * ss, H2 = o.h * ss; for (let y = 0; y < o.h; y++) for (let X = 0; X < o.w; X++) { let a = 0, r = 0, v = 0, b = 0; for (let j = 0; j < ss; j++) for (let i = 0; i < ss; i++) { const z = ((vy + H2 - 1 - y * ss - j) * W3 + vx + X * ss + i) * 4; if (P[z + 3]) { a++; r += P[z]; v += P[z + 1]; b += P[z + 2]; } } if (a) { const z = (y * o.w + X) * 4; d[z] = r / a; d[z + 1] = v / a; d[z + 2] = b / a; d[z + 3] = a / n2 * 255; } } x.putImageData(im, 0, 0); return q; }
function retrato(pinta, o) { if (!figGL()) return null; const ss = o.ss || 2, W2 = o.w * ss, H2 = o.h * ss; retPrep(W2, H2); retPinta(pinta, o, 0, 0); return retLee(W2, H2) ? retSaca(o, 0, 0, W2, ss) : null; }
// muchos dibujos del mismo tamaño en una sola pasada (los iconos)
function retratos(L) { if (!L.length || !figGL()) return []; const o0 = L[0][1], ss = o0.ss || 2, w = o0.w * ss, h = o0.h * ss, c = Math.ceil(Math.sqrt(L.length)), f = Math.ceil(L.length / c); retPrep(w * c, h * f); L.forEach(([p, o], i) => retPinta(p, o, i % c * w, (i / c | 0) * h)); return retLee(w * c, h * f) ? L.map(([, o], i) => retSaca(o, i % c * w, (i / c | 0) * h, w * c, ss)) : []; }
const IDEN = (x = 0, y = 0, z = 0, ry = 0, s = 1, rx = 0, rz = 0) => { const B = new Float32Array(12); mGira(B, 0, rx, ry, rz, x, y, z, s); return B; };
