// ---------- Motor 3D: WebGL2 sin librerías ----------
// El mundo es 3D (terreno con relieve, árboles, rocas, casas, agua, sombras) y los personajes siguen siendo
// pixel art: todo lo que antes se pintaba en el lienzo pasa por Lienzo3, que lo convierte en láminas
// dentro de la escena. Las reglas del juego no saben nada de esto.
// Ejes: x = este, y = arriba, z = sur (la «y» del juego).
const V3 = { on: false, gl: null, gen: 0, pr: {}, esc: 1, calor: 0, ojo: [0, 0, 0], C: [0, 0, 0], VP: new Float32Array(16), iVP: null, tb: 0, falla: '' };
const CAM3 = { inc: 48 * Math.PI / 180, fov: 22 * Math.PI / 180, alto: 12.4 };
let cv3 = null;

const M4 = {
  por(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
  pers(f, as, n, l) { const t = 1 / Math.tan(f / 2), o = new Float32Array(16); o[0] = t / as; o[5] = t; o[10] = (l + n) / (n - l); o[11] = -1; o[14] = 2 * l * n / (n - l); return o; },
  orto(a, b, n, l) { const o = new Float32Array(16); o[0] = 1 / a; o[5] = 1 / b; o[10] = -2 / (l - n); o[14] = -(l + n) / (l - n); o[15] = 1; return o; },
  mira(e, c, up) { let zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2], l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l; let xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx; l = Math.hypot(xx, xy, xz); xx /= l; xy /= l; xz /= l; const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx; return new Float32Array([xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0, -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1]); }
};
const aClip = (m, x, y, z) => { const w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, (m[2] * x + m[6] * y + m[10] * z + m[14]) / w]; };

// ----- Programas -----
const GLSL_LUZ = `
uniform vec3 uAmb,uSol;uniform float uSolA,uT,uNub,uRay;uniform vec4 uLM,uVac;uniform mat4 uSM;uniform sampler2D tLM,tNub;uniform highp sampler2DShadow tSM;uniform float uSMt;
float sombraEn(vec3 w){if(uSMt<=0.)return 1.;vec3 p=(uSM*vec4(w,1.)).xyz*.5+.5;if(p.x<.01||p.y<.01||p.x>.99||p.y>.99||p.z>1.)return 1.;p.z-=.0022;float e=uSMt*.75;
return (texture(tSM,p+vec3(-e,-e*.4,0.))+texture(tSM,p+vec3(e*.4,-e,0.))+texture(tSM,p+vec3(e,e*.4,0.))+texture(tSM,p+vec3(-e*.4,e,0.)))*.25;}
float sombra1(vec3 w){if(uSMt<=0.)return 1.;vec3 p=(uSM*vec4(w,1.)).xyz*.5+.5;if(p.x<.01||p.y<.01||p.x>.99||p.y>.99)return 1.;p.z-=.004;return texture(tSM,p);}
vec3 luzDe(vec3 w,vec3 n,float s,float fo){float d=max(dot(n,uSol),0.)/max(uSol.y,.25);float nu=1.-uNub*texture(tNub,(w.xz+vec2(uT*.55,uT*.25))/24.).a;
float k=uSolA*min(d,1.28)*s*nu+(1.-uSolA)*(.8+.2*n.y);vec3 l=texture(tLM,(w.xz-uLM.xy)*uLM.zw).rgb*2.;return uAmb*k+l*fo*(.75+.25*max(n.y,0.))+uRay;}
vec3 hondo(vec3 c,float y){return mix(c,uVac.rgb,uVac.a*clamp((-y-.6)/3.6,0.,1.));}
`;
const SH = {
  suelo: [`#version 300 es
precision highp float;layout(location=0)in vec2 aG;layout(location=1)in vec4 aH;uniform vec2 uO;uniform mat4 uVP;out vec3 vW;out vec2 vU;out vec3 vN;
void main(){vW=vec3(uO.x+aG.x,aH.x,uO.y+aG.y);vU=aG/16.;vN=vec3(aH.y,1.,aH.z);gl_Position=uVP*vec4(vW,1.);}`,
  `#version 300 es
precision highp float;in vec3 vW;in vec2 vU;in vec3 vN;out vec4 o;uniform sampler2D tT,tB,tH,tE;uniform vec4 uLq;uniform vec3 uEs;${GLSL_LUZ}
void main(){vec4 t=texture(tT,vU);vec3 n=normalize(vN);vec3 c=t.rgb;float ag=0.;
if(uLq.x>0.&&t.a<.995){vec2 p=vW.xz*16.;float v=uLq.y;vec2 on=vec2(sin(vW.z*1.7+uT*1.1),cos(vW.x*1.5+uT*.9))*1.4;vec3 a=texture(tB,(p+on+vec2(2.2,1.1)*uT*v)/128.).rgb;vec4 h=texture(tH,(p-on+vec2(5.,2.4)*uT*v)/128.),g=texture(tH,(p*1.07+vec2(53.,31.)+vec2(-3.4,1.6)*uT*v)/128.);
a+=h.rgb*.13+g.rgb*.1;float br=h.a*g.a;a+=br*uLq.z*vec3(1.,.97,.86);ag=1.-t.a;c+=a*ag;if(uEs.z>0.){vec2 e=texture(tE,vU).rg;c=mix(c,vec3(.97,1.,1.),e.r*uEs.x+e.g*uEs.y);}}
float s=sombraEn(vW+vec3(0.,.02,0.));vec3 l=luzDe(vW,n,s,1.);if(uLq.w>0.)l=mix(l,vec3(1.15),uLq.w*ag);o=vec4(hondo(c*l,vW.y),1.);}`],
  malla: [`#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec4 aN;layout(location=2)in vec4 aC;layout(location=3)in vec4 iA;layout(location=4)in vec4 iB;uniform mat4 uVP;uniform float uT,uVie;out vec3 vW,vO;out vec3 vN;flat out float vM;out vec3 vC;out float vH;
void main(){vec3 p=aP*vec3(iA.w,iB.w,iA.w);vH=p.y;float co=cos(iB.x),si=sin(iB.x);vM=floor(aN.w*127.+.5);vO=p+vec3(iA.x*.37,0.,iA.z*.61);p=vec3(p.x*co+p.z*si,p.y,p.z*co-p.x*si);vN=vec3(aN.x*co+aN.z*si,aN.y,aN.z*co-aN.x*si);
float q=max(p.y-.4,0.)*iB.y;p.x+=q*(sin(uT*1.4+iA.x*.7+iA.z*.3)*uVie*.05)+iB.z*max(p.y,.2);p.z+=q*cos(uT*1.1+iA.x*.5)*uVie*.02;vW=p+iA.xyz;vC=aC.rgb;gl_Position=uVP*vec4(vW,1.);}`,
  `#version 300 es
precision highp float;in vec3 vW,vO,vN;flat in float vM;in vec3 vC;in float vH;out vec4 o;uniform vec3 uOj;uniform vec4 uVe[6];uniform vec4 uTi;uniform float uDis;${GLSL_LUZ}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float by(vec2 p){ivec2 i=ivec2(p)&3;int k=i.y*4+i.x;int B[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);return (float(B[k])+.5)/16.;}
void main(){if(uDis>0.&&by(gl_FragCoord.xy)<uDis)discard;for(int i=0;i<6;i++){if(uVe[i].w<=0.||vH<(vM>.5&&vM<2.5?.3:.8)||gl_FragCoord.z>uVe[i].z)continue;vec2 q=(gl_FragCoord.xy-uVe[i].xy)/uVe[i].w;float d=dot(q,q);if(d<1.&&by(gl_FragCoord.xy)>smoothstep(.35,1.,d)*.95+.06)discard;}
vec3 n=normalize(vN);vec3 px=floor(vO*16.+n*.25+.001);float r=h3(px),r2=h3(floor(px/3.)+7.);vec3 c=vC;float em=0.;int m=int(vM);float sub=0.;if(m==0)sub=.1;
if(m==1){float f=fract(vO.y*2.+.02);sub=f<.1?-.34:f>.9?.12:0.;r=mix(r,h3(vec3(px.x*.2+px.z*.2,px.y,floor(vO.y*2.))),.6);if(h3(vec3(floor((vO.x+vO.z)*.9),floor(vO.y*2.),3.))>.5&&fract((vO.x+vO.z)*.9)<.06)sub=-.3;}
else if(m==2){float fy=vO.y*2.5;float fx=(abs(n.x)>.5?vO.z:vO.x)*1.6+floor(fy)*.5;sub=fract(fy)<.13||fract(fx)<.08?-.36:0.;c*=.86+.3*h3(vec3(floor(fx),floor(fy),1.));}
else if(m==3){r=mix(r,h3(vec3(px.x,floor(px.y*.5+px.z*.5),0.)),.75);float f=fract(length(vO.yz)*2.2);sub=f<.16?-.25:0.;}
else if(m==4){float v=abs(dot(n,normalize(uOj-vW)));if(v<.5&&r2*.6+r*.4>v*1.5+.12)discard;sub=r2<.24?-.19:r>.86?.2:r2>.8?.11:0.;r=r*.6+.2;c*=1.2;}
else if(m==5){sub=h3(vec3(floor((atan(vO.z,vO.x))*4.),floor(px.y/5.),2.))<.3?-.26:0.;c*=1.2;}
else if(m==6){em=1.;r=.5;}
else if(m==7){sub=pow(max(dot(reflect(-uSol,n),normalize(uOj-vW)),0.),8.)*.8+(r>.93?.35:0.);}
else if(m==8){float f=fract(vO.x+.5);sub=min(fract(vO.x*2.),fract(vO.z))<.06?-.28:0.;r=mix(r,h3(vec3(floor(vO.x*2.),px.z*.25,5.)),.5);}
float b=clamp(.78+(r-.5)*mix(.26,.07,smoothstep(.55,.9,vC.g))+sub,.2,1.5);c*=b;float s=sombraEn(vW+n*.06);vec3 l=luzDe(vW,n,s,m==3?.22:1.);vec3 f=mix(c*l,c*1.25,em);f=mix(f,uTi.rgb,uTi.a);o=vec4(hondo(f,vW.y),1.);}`],
  mallaS: [null, `#version 300 es
precision mediump float;void main(){}`],
  lam: [`#version 300 es
precision highp float;layout(location=0)in vec3 aA;layout(location=1)in vec2 aL;layout(location=2)in vec2 aU;layout(location=3)in float aF;layout(location=4)in vec4 aC;uniform mat4 uVP;uniform vec3 uDer,uArr,uHac;uniform float uModo;out vec3 vU;out vec4 vC;flat out ivec2 vF;out vec3 vL;${GLSL_LUZ}
void main(){int f=int(aF);vF=ivec2(f>>2&1,f>>4&1);vU=vec3(aU,float(f&3));vC=aC;vL=vec3(1.);
if(uModo>2.5){gl_Position=vec4(aA.xy,0.,1.);return;}
if(uModo>1.5){gl_Position=uVP*vec4(aA,1.);if((f>>3&1)==0)vL=mix(luzDe(aA,vec3(0.,1.,0.),1.,1.),vec3(1.),.35);return;}
vec3 p=aA+uDer*aL.x-uArr*aL.y;gl_Position=uVP*vec4(p,1.);vec4 q=uVP*vec4(aA+uHac*.45+((f>>6&1)==1?vec3(0.,max(0.,-aL.y)/max(.3,uArr.y),.35):vec3(0.)),1.);gl_Position.z=q.z/q.w*gl_Position.w;if((f>>3&1)==0){float s=sombra1(aA+vec3(0.,.7,.25));vL=luzDe(aA,vec3(0.,.92,.38),mix(1.,s,.85),1.);vL=min(vL,vec3(1.));}}`,
  `#version 300 es
precision highp float;precision highp sampler2DArray;in vec3 vU;in vec4 vC;flat in ivec2 vF;in vec3 vL;out vec4 o;uniform sampler2DArray tA;uniform vec2 uTA;
void main(){vec2 t=vU.xy;if(vF.y==0){vec2 k=t*uTA,i=floor(k+.5),w=max(fwidth(k),vec2(1e-4));t=(i+clamp((k-i)/w,-.5,.5))/uTA;}vec4 c=texture(tA,vec3(t,vU.z))*vC.a;c.rgb*=vC.rgb*vL;if(vF.x==1)c.a=0.;if(c.a<.004&&dot(c.rgb,c.rgb)<1e-5)discard;o=c;}`],
  lamS: [`#version 300 es
precision highp float;layout(location=0)in vec3 aA;layout(location=1)in vec2 aL;layout(location=2)in vec2 aU;layout(location=3)in float aF;layout(location=4)in vec4 aC;uniform mat4 uVP;out vec3 vU;
void main(){int f=int(aF);vU=vec3(aU,float(f&3));vec3 p=aA+vec3(aL.x,-aL.y,0.);gl_Position=uVP*vec4(p,1.);if((f>>5&1)==1||(f>>2&1)==1||aC.a<.4)gl_Position=vec4(2.,2.,2.,1.);}`,
  `#version 300 es
precision mediump float;precision mediump sampler2DArray;in vec3 vU;uniform sampler2DArray tA;void main(){if(texture(tA,vU).a<.5)discard;}`],
  foco: [`#version 300 es
precision highp float;layout(location=0)in vec2 aQ;layout(location=1)in vec4 iP;layout(location=2)in vec4 iC;uniform vec4 uLM;out vec2 vQ;out vec3 vC;void main(){vQ=aQ;vC=iC.rgb*iC.a;vec2 p=(iP.xy+aQ*iP.z-uLM.xy)*uLM.zw;gl_Position=vec4(p*2.-1.,0.,1.);}`,
  `#version 300 es
precision mediump float;in vec2 vQ;in vec3 vC;out vec4 o;void main(){float d=length(vQ);float k=max(0.,1.-d);k=k*k*(3.-2.*k);o=vec4(vC*k*.5,1.);}`],
  baja: [`#version 300 es
precision highp float;uniform vec2 uE;out vec2 v;void main(){vec2 p=vec2(float(gl_VertexID<<1&2),float(gl_VertexID&2));v=p*uE;gl_Position=vec4(p*2.-1.,0.,1.);}`,
  `#version 300 es
precision mediump float;in highp vec2 v;out vec4 o;uniform sampler2D tT;uniform highp vec2 uD;uniform highp vec2 uTop;vec3 t(highp vec2 q){return texture(tT,min(v+q,uTop)).rgb;}void main(){vec3 c=t(vec2(0.))*.29+(t(uD*1.35)+t(-uD*1.35))*.24+(t(uD*3.2)+t(-uD*3.2))*.115;o=vec4(c,1.);}`],
  fin: [null, `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D tT,tB;uniform vec2 uE;uniform vec4 uP;uniform vec4 uDo;uniform vec3 uTin;
void main(){vec2 q=v/uE;vec3 c=texture(tT,v).rgb;if(uP.x>0.){vec3 b=texture(tB,q*uTin.z).rgb;float y=q.y-.5;float d=smoothstep(.2,.52,abs(y+.03))*uP.x;c=mix(c,b,d*.85);vec3 g=max(b-.5,0.);c+=g*g*uP.y+b*uP.z;}
c=(c-.5)*1.06+.5;float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.08);vec2 z=(q-.5)*vec2(1.15,1.05);float vi=smoothstep(.34,.86,length(z));c*=1.-vi*.34;c=mix(c,uDo.rgb,uDo.a*vi*1.5);o=vec4(c,1.);}`]
};
SH.mallaS[0] = SH.malla[0]; SH.fin[0] = SH.baja[0];
function programa(n) {
  const g = V3.gl, p = g.createProgram(), m = (t, s) => { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); g.attachShader(p, h); return h; }, a = m(g.VERTEX_SHADER, SH[n][0]), b = m(g.FRAGMENT_SHADER, SH[n][1]); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS) && !g.isContextLost()) throw new Error(n + ': ' + (g.getShaderInfoLog(a) || '') + (g.getShaderInfoLog(b) || '') + g.getProgramInfoLog(p)); const u = { p }; for (let i = 0, k = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < k; i++) { const q = g.getActiveUniform(p, i).name; u[q.replace('[0]', '')] = g.getUniformLocation(p, q); } return u;
}
// unidades de textura fijas: 0 propia, 1 luz, 2 nubes, 3 sombras, 4 atlas, 5-7 líquidos y espuma
const UNI = { tT: 0, tLM: 1, tNub: 2, tSM: 3, tA: 4, tB: 5, tH: 6, tE: 7 };

// ----- Arranque -----
function inicia3() {
  cv3 = $('lienzo3'); const g = V3.gl = cv3.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); if (!g) { V3.falla = 'sin WebGL2'; return false; } if (!V3.oye) { V3.oye = 1; cv3.addEventListener('webglcontextlost', e => { e.preventDefault(); V3.perdido = 1; }); cv3.addEventListener('webglcontextrestored', () => { V3.perdido = 0; try { recursos3(); } catch (x) { console.error(x); } if (G.w) olvidaSuelo(); }); } return recursos3();
}
const texN = (fil, rep) => { const g = V3.gl, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, fil); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, fil === g.NEAREST ? g.NEAREST : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, rep); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, rep); return t; };
function recursos3() {
  const g = V3.gl; V3.gen++; V3.ani = g.getExtension('EXT_texture_filter_anisotropic'); V3.pr = {}; for (const n in SH) { let u; try { u = programa(n); } catch (e) { if (!n.startsWith('fig')) throw e; console.error(e); FIG.mal = 1; continue; } V3.pr[n] = u; g.useProgram(u.p); for (const k in UNI) if (u[k]) g.uniform1i(u[k], UNI[k]); }
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); V3.va = g.createVertexArray();
  // rejilla de un trozo: 17x17 esquinas
  const gr = new Float32Array(289 * 2), ix = new Uint16Array(256 * 6); for (let j = 0; j < 17; j++) for (let i = 0; i < 17; i++) { gr[(j * 17 + i) * 2] = i; gr[(j * 17 + i) * 2 + 1] = j; } for (let j = 0, k = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const a = j * 17 + i; ix.set((i + j) & 1 ? [a, a + 17, a + 1, a + 1, a + 17, a + 18] : [a, a + 17, a + 18, a, a + 18, a + 1], k); k += 6; }
  const buf = (t, d, u = g.STATIC_DRAW) => { const b = g.createBuffer(); g.bindBuffer(t, b); g.bufferData(t, d, u); return b; }; V3.rej = buf(g.ARRAY_BUFFER, gr); g.bindVertexArray(null); V3.rejI = buf(g.ELEMENT_ARRAY_BUFFER, ix);
  const Q = 16000, qi = new Uint16Array(Q * 6); for (let i = 0; i < Q; i++) qi.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6); V3.qI = buf(g.ELEMENT_ARRAY_BUFFER, qi); V3.qB = g.createBuffer(); V3.inB = g.createBuffer(); V3.foB = g.createBuffer(); V3.cua = buf(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, 1, 1, -1, 1]));
  // atlas de láminas
  ATL.ini(); for (const k in MALLAS) delete MALLAS[k]; V3.blanca = ATL.blanco;
  // mapa de luz
  V3.lmT = texN(g.LINEAR, g.CLAMP_TO_EDGE); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, 128, 128, 0, g.RGBA, g.UNSIGNED_BYTE, null); V3.lmF = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, V3.lmF); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, V3.lmT, 0);
  V3.smT = null; V3.liqT = {}; V3.nubT = null; V3.ta = 0; V3.neg = texN(g.NEAREST, g.CLAMP_TO_EDGE); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); tamano3(); return true;
}
function mapaSombra(N) { const g = V3.gl; if (V3.smT && V3.smN === N) return; if (V3.smT) { g.deleteTexture(V3.smT); g.deleteFramebuffer(V3.smF); } V3.smN = N; const t = V3.smT = g.createTexture(); g.activeTexture(g.TEXTURE3); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 1, g.DEPTH_COMPONENT16, N, N); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE], [g.TEXTURE_COMPARE_FUNC, g.LEQUAL]]) g.texParameteri(g.TEXTURE_2D, k, v); V3.smF = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, V3.smF); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, t, 0); g.activeTexture(g.TEXTURE0); }
// tamaño del lienzo según la calidad; la resolución dinámica usa una parte del mismo búfer
function tamano3() {
  const g = V3.gl; if (!g) return; const r = window.devicePixelRatio || 1, w0 = innerWidth * r, h0 = innerHeight * r, k = [0, .5, .62, .8, 1][CAL] || .8, top = [0, 620, 760, 1000, 1440][CAL] || 1000, q = Math.min(k, top / Math.min(w0, h0)), w = Math.max(200, Math.round(w0 * q)), h = Math.max(120, Math.round(h0 * q)); if (cv3.width !== w || cv3.height !== h || V3.tg !== V3.gen) {
    V3.tg = V3.gen; cv3.width = w; cv3.height = h; for (const k2 of ['f', 'b0', 'b1']) if (V3[k2] && V3[k2].gen === V3.gen) { g.deleteFramebuffer(V3[k2].f); g.deleteTexture(V3[k2].t); if (V3[k2].d) g.deleteRenderbuffer(V3[k2].d); }
    const ob = (W2, H2, d) => { g.activeTexture(g.TEXTURE0); const t = texN(g.LINEAR, g.CLAMP_TO_EDGE); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, W2, H2, 0, g.RGBA, g.UNSIGNED_BYTE, null); const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); let rb = null; if (d) { rb = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, rb); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT24, W2, H2); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, rb); } return { f, t, d: rb, w: W2, h: H2, gen: V3.gen }; }; V3.f = ob(w, h, 1); V3.b0 = ob(w >> 2, h >> 2); V3.b1 = ob(w >> 2, h >> 2);
  } cv3.style.width = innerWidth + 'px'; cv3.style.height = innerHeight + 'px';
}

// ----- Atlas: cada dibujo se sube una sola vez -----
const ATL = {
  N: 2048, L: 6, sh: null, l: 0, blanco: null, subidas: 0,
  ini() { const g = V3.gl; g.activeTexture(g.TEXTURE4); this.t = g.createTexture(); g.bindTexture(g.TEXTURE_2D_ARRAY, this.t); g.texStorage3D(g.TEXTURE_2D_ARRAY, 1, g.RGBA8, this.N, this.N, this.L); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D_ARRAY, k, v); g.activeTexture(g.TEXTURE0); this.vacia(); },
  vacia() { const q = V3.gl, f = q.createFramebuffer(); q.bindFramebuffer(q.FRAMEBUFFER, f); q.clearColor(0, 0, 0, 0); q.disable(q.SCISSOR_TEST); for (let i = 0; i < this.L; i++) { q.framebufferTextureLayer(q.FRAMEBUFFER, q.COLOR_ATTACHMENT0, this.t, 0, i); q.clear(q.COLOR_BUFFER_BIT); } q.bindFramebuffer(q.FRAMEBUFFER, null); q.deleteFramebuffer(f); this.g = (this.g || 0) + 1; this.l = 0; this.y = 0; this.sh = []; const c = lienzo(4, 4), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 4, 4); const e = this.pon(c); this.blanco = [(e.x + 2) / this.N, (e.y + 2) / this.N, e.l]; },
  hueco(w, h) { for (const s of this.sh) if (s.h >= h && s.h <= h * 1.35 + 4 && this.N - s.x >= w) { const o = { x: s.x, y: s.y, l: s.l }; s.x += w; return o; } if (this.y + h > this.N) { if (this.l + 1 >= this.L) return null; this.l++; this.y = 0; } const s = { x: w, y: this.y, h, l: this.l }; this.sh.push(s); this.y += h; return { x: 0, y: s.y, l: s.l }; },
  // sitio de un lienzo (usa su hoja fina si la tiene)
  pon(c) { const f = c.hd || c; if (f._at && f._at.g === this.g) return f._at; const w = f.width, h = f.height; if (!w || !h) return null; let o = this.hueco(w + 2, h + 2); if (!o) { this.lleno = 1; this.vacia(); o = this.hueco(w + 2, h + 2); if (!o) return null; } const g = V3.gl; g.activeTexture(g.TEXTURE4); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texSubImage3D(g.TEXTURE_2D_ARRAY, 0, o.x + 1, o.y + 1, o.l, w, h, 1, g.RGBA, g.UNSIGNED_BYTE, f); g.activeTexture(g.TEXTURE0); this.subidas++; return f._at = { g: this.g, x: o.x + 1, y: o.y + 1, l: o.l, k: w / c.width, kh: h / c.height }; }
};

// ----- Lienzo3: habla como un lienzo 2D y deja láminas en un lote -----
class Lote { constructor(n = 2048) { this.n = 0; this.cap = n; this.b = new ArrayBuffer(n * 4 * 36); this.f = new Float32Array(this.b); this.u = new Uint32Array(this.b); } crece() { const b = new ArrayBuffer(this.b.byteLength * 2); new Uint8Array(b).set(new Uint8Array(this.b)); this.b = b; this.f = new Float32Array(b); this.u = new Uint32Array(b); this.cap *= 2; } }
const LOT = { sue: new Lote(1024), esc: new Lote(4096), enc: new Lote(1024), pan: new Lote(1024) };
const _colC = new Map();
function color3(s) { let c = _colC.get(s); if (c) return c; if (typeof s !== 'string') return [255, 255, 255, 1]; if (s[0] === '#') { const h = s.length < 6 ? s.slice(1).split('').map(q => q + q).join('') : s.slice(1); c = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), h.length > 6 ? parseInt(h.slice(6, 8), 16) / 255 : 1]; } else { const m = s.match(/[\d.]+/g) || [255, 255, 255]; c = [+m[0], +m[1], +m[2], m[3] === undefined ? 1 : +m[3]]; } if (_colC.size > 600) _colC.clear(); _colC.set(s, c); return c; }
class Lienzo3 {
  constructor() { this.pila = []; this.pt = []; this.reset(); this.lote = LOT.esc; this.modo = 0; this.ax = this.ay = this.az = 0; this.fl = 0; this.canvas = { width: 1, height: 1 }; this.lineWidth = 1; this.lineJoin = this.lineCap = ''; this.imageSmoothingEnabled = false; }
  reset() { this.a = this.d = 1; this.b = this.c = this.e = this.f = 0; this.globalAlpha = 1; this.globalCompositeOperation = 'source-over'; this.fillStyle = this.strokeStyle = '#fff'; this.cl = null; this.pila.length = 0; }
  // modo 0: lámina de pie anclada en un punto; 1: pegado al suelo; 2: pantalla
  ancla(lote, x, y, z, fl = 0) { this.lote = lote; this.modo = 0; this.ax = x; this.ay = y; this.az = z; this.fl = fl; this.reset(); }
  suelo(ox, oy) { this.lote = LOT.sue; this.modo = 1; this.ax = ox; this.az = oy; this.fl = 0; this.reset(); }
  pantalla() { this.lote = LOT.pan; this.modo = 2; this.fl = 8; this.reset(); }
  save() { this.pila.push([this.a, this.b, this.c, this.d, this.e, this.f, this.globalAlpha, this.globalCompositeOperation, this.fillStyle, this.strokeStyle, this.cl, this.lineWidth]); }
  restore() { const p = this.pila.pop(); if (!p) return;[this.a, this.b, this.c, this.d, this.e, this.f, this.globalAlpha, this.globalCompositeOperation, this.fillStyle, this.strokeStyle, this.cl, this.lineWidth] = p; }
  setTransform(a, b, c, d, e, f) { this.a = this.d = 1; this.b = this.c = this.e = this.f = 0; }
  translate(x, y) { this.e += this.a * x + this.c * y; this.f += this.b * x + this.d * y; }
  scale(x, y) { this.a *= x; this.b *= x; this.c *= y; this.d *= y; }
  rotate(r) { const k = Math.cos(r), s = Math.sin(r), { a, b, c, d } = this; this.a = a * k + c * s; this.b = b * k + d * s; this.c = c * k - a * s; this.d = d * k - b * s; }
  _v(L, x, y, u, v, F, col) { const i = L.n++ * 9, f = L.f; if (this.modo === 0) { f[i] = this.ax; f[i + 1] = this.ay; f[i + 2] = this.az; f[i + 3] = x / 16; f[i + 4] = y / 16; } else if (this.modo === 1) { const X = this.ax + x / 16, Z = this.az + y / 16; f[i] = X; f[i + 1] = alt(X, Z) + .02; f[i + 2] = Z; f[i + 3] = f[i + 4] = 0; } else { f[i] = x / VW * 2 - 1; f[i + 1] = 1 - y / VH * 2; f[i + 2] = 0; f[i + 3] = f[i + 4] = 0; } f[i + 5] = u; f[i + 6] = v; f[i + 7] = F; L.u[i + 8] = col; }
  // cuadrilátero ya transformado: x0,y0..x3,y3 con sus coordenadas de textura
  _q(p, lay, r, g, b, a) {
    a *= this.globalAlpha; if (a <= .003) return; const F = lay | (this.globalCompositeOperation === 'lighter' ? 4 | 8 : 0) | this.fl | (this.imageSmoothingEnabled ? 16 : 0), col = ((a > 1 ? 255 : a * 255 | 0) << 24 | b << 16 | g << 8 | r) >>> 0, L = this.lote; if (this.cl) { p = this._rec(p); if (!p) return; } const n = p.length >> 2; for (let k = 1; k + 1 < n; k += 2) { if (L.n + 4 > L.cap * 4) L.crece(); const c = k * 4, d = c + 4, e = k + 2 < n ? d + 4 : d; this._v(L, p[0], p[1], p[2], p[3], F, col); this._v(L, p[c], p[c + 1], p[c + 2], p[c + 3], F, col); this._v(L, p[d], p[d + 1], p[d + 2], p[d + 3], F, col); this._v(L, p[e], p[e + 1], p[e + 2], p[e + 3], F, col); }
  }
  _rec(p) { // recorta contra un polígono convexo
    const C = this.cl, m = C.length; for (let i = 0; i < m && p.length; i += 2) { const ax = C[i], ay = C[i + 1], bx = C[(i + 2) % m], by = C[(i + 3) % m], o = [], s = (x, y) => (bx - ax) * (y - ay) - (by - ay) * (x - ax); for (let k = 0; k < p.length; k += 4) { const q = (k + 4) % p.length, d0 = s(p[k], p[k + 1]), d1 = s(p[q], p[q + 1]); if (d0 >= 0) o.push(p[k], p[k + 1], p[k + 2], p[k + 3]); if ((d0 >= 0) !== (d1 >= 0)) { const t = d0 / (d0 - d1); for (let z = 0; z < 4; z++) o.push(p[k + z] + (p[q + z] - p[k + z]) * t); } } p = o; } return p.length >= 12 ? p : null;
  }
  drawImage(im, ...z) {
    if (!im || !im.width) return; const e = ATL.pon(im); if (!e) return; let sx = 0, sy = 0, sw = im.width, sh = im.height, x, y, w, h; if (z.length === 2) { [x, y] = z; w = sw; h = sh; } else if (z.length === 4)[x, y, w, h] = z; else { [sx, sy, sw, sh, x, y, w, h] = z; if (sx < 0) sx = 0; if (sx + sw > im.width) { w *= (im.width - sx) / sw; sw = im.width - sx; } if (sy + sh > im.height) { h *= (im.height - sy) / sh; sh = im.height - sy; } if (sw <= 0 || sh <= 0) return; }
    const N = ATL.N, o5 = this.imageSmoothingEnabled ? .5 : 0, u0 = (e.x + sx * e.k + o5) / N, v0 = (e.y + sy * e.kh + o5) / N, u1 = (e.x + (sx + sw) * e.k - o5) / N, v1 = (e.y + (sy + sh) * e.kh - o5) / N, { a, b, c, d } = this, X = this.e + a * x + c * y, Y = this.f + b * x + d * y, ax = a * w, ay = b * w, cx2 = c * h, cy2 = d * h; this._q([X, Y, u0, v0, X + ax, Y + ay, u1, v0, X + ax + cx2, Y + ay + cy2, u1, v1, X + cx2, Y + cy2, u0, v1], e.l, 255, 255, 255, 1);
  }
  _col(pts, s) { const k = color3(s), B = ATL.blanco, p = []; for (let i = 0; i < pts.length; i += 2) p.push(pts[i], pts[i + 1], B[0], B[1]); this._q(p, B[2], k[0], k[1], k[2], k[3]); }
  _t(x, y) { return [this.e + this.a * x + this.c * y, this.f + this.b * x + this.d * y]; }
  fillRect(x, y, w, h) { const { a, b, c, d } = this, X = this.e + a * x + c * y, Y = this.f + b * x + d * y; this._col([X, Y, X + a * w, Y + b * w, X + a * w + c * h, Y + b * w + d * h, X + c * h, Y + d * h], this.fillStyle); }
  clearRect() { } strokeRect(x, y, w, h) { this.beginPath(); this.moveTo(x, y); this.lineTo(x + w, y); this.lineTo(x + w, y + h); this.lineTo(x, y + h); this.closePath(); this.stroke(); }
  beginPath() { this.pt = []; this.su = null; } moveTo(x, y) { this.su = [...this._t(x, y)]; this.pt.push(this.su); } lineTo(x, y) { if (!this.su) return this.moveTo(x, y); this.su.push(...this._t(x, y)); } closePath() { if (this.su) this.su.cer = 1; }
  rect(x, y, w, h) { this.moveTo(x, y); this.lineTo(x + w, y); this.lineTo(x + w, y + h); this.lineTo(x, y + h); this.closePath(); }
  arc(x, y, r, a0, a1, inv) { this.ellipse(x, y, r, r, 0, a0, a1, inv); }
  ellipse(x, y, rx, ry, ro, a0, a1, inv) { const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) / TAU * (rx > 40 ? 44 : 26))), todo = Math.abs(a1 - a0) >= TAU - .01; if (todo) this.su = null; for (let i = 0; i <= n; i++) { const q = i / n, t = inv ? a0 - (a1 - a0) * q : a0 + (a1 - a0) * q, X = x + Math.cos(t) * rx, Y = y + Math.sin(t) * ry; i || this.su ? this.lineTo(X, Y) : this.moveTo(X, Y); } if (todo) this.su.cer = 1; }
  quadraticCurveTo(x1, y1, x2, y2) { const s = this.su, l = s.length, x0 = s[l - 2], y0 = s[l - 1], [a, b] = this._t(x1, y1), [c, d] = this._t(x2, y2); for (let i = 1; i <= 8; i++) { const t = i / 8, k = 1 - t; s.push(k * k * x0 + 2 * k * t * a + t * t * c, k * k * y0 + 2 * k * t * b + t * t * d); } }
  clip() { const p = this.pt[0]; if (!p) return; let ar = 0; for (let i = 0; i < p.length; i += 2) { const q = (i + 2) % p.length; ar += p[i] * p[q + 1] - p[q] * p[i + 1]; } if (ar < 0) { const o = []; for (let i = p.length - 2; i >= 0; i -= 2) o.push(p[i], p[i + 1]); this.cl = o; } else this.cl = [...p]; }
  fill() { const P = this.pt; if (P.length === 2 && P[0].length === P[1].length && P[0].length > 20) { const [a, b] = P, n = a.length / 2; for (let i = 0; i + 1 < n; i++) { const k = i * 2, q = (n - 1 - i) * 2; this._col([a[k], a[k + 1], a[k + 2], a[k + 3], b[q - 2], b[q - 1], b[q], b[q + 1]], this.fillStyle); } return; } for (const p of P) if (p.length >= 6) this._col(p, this.fillStyle); }
  stroke() { const w = this.lineWidth * (Math.hypot(this.a, this.b) + Math.hypot(this.c, this.d)) / 4; for (const p of this.pt) { const n = p.length; for (let i = 0; i + (p.cer ? 0 : 2) < n; i += 2) { const q = (i + 2) % n, x0 = p[i], y0 = p[i + 1], x1 = p[q], y1 = p[q + 1], l = Math.hypot(x1 - x0, y1 - y0); if (l < .01) continue; const nx = -(y1 - y0) / l * w, ny = (x1 - x0) / l * w; this._col([x0 + nx, y0 + ny, x1 + nx, y1 + ny, x1 - nx, y1 - ny, x0 - nx, y0 - ny], this.strokeStyle); } } }
  fillText() { } strokeText() { }
}
const L3 = new Lienzo3();
