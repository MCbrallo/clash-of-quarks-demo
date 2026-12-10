// Pintor: WebGL2 a pelo. Resolución interna 640 por 360, luz en un búfer aparte, personajes iluminados con sus normales,
// haces y rayos calculados en el sombreador, resplandor y etalonaje al final. Todo lo que el arte hacía en Python a un segundo
// por fotograma, aquí en una pasada por la tarjeta gráfica.
'use strict';
// El alto interno es siempre 360. El ancho se ajusta una vez, al arrancar, a la forma de la pantalla: 640 en un monitor, hasta 800 en un móvil alargado.
// Pantalla completa. Si el navegador deja pasar a pantalla completa, la forma es la de la pantalla entera y no la de la ventana,
// porque el juego se pone a pantalla completa con el primer clic y así la llena sin franjas. Si no deja (iPhone, un marco sin permiso) o es una prueba, la de la ventana.
// El alto virtual es fijo. El ancho sigue a la forma de la ventana, entre 640 (16:9) y 864 (un poco mas que 21:9), y cambia en caliente.
// Antes se fijaba al cargar y, si la ventana cambiaba de forma (pantalla completa, barra de marcadores), quedaban franjas negras a los lados.
// Quien lo cambia es ponAncho() de principal.js, que luego llama a PIN.reancho(). Va de cuatro en cuatro por los destinos a un cuarto.
const VH = 360, VW_MIN = 640, VW_MAX = 864;
let VW = (() => { try { const w = innerWidth, h = innerHeight; if (!(w > 0 && h > 0) || h > w * 1.05) return 640; return Math.min(VW_MAX, Math.max(VW_MIN, Math.round(VH * w / h / 4) * 4)); } catch (e) { return 640; } })();
const VS_PANT = `#version 300 es
in vec2 aP; out vec2 vUV; out vec2 vS;
void main(){ vUV = aP*0.5+0.5; vS = vec2(vUV.x*@VW@.0, (1.0-vUV.y)*${VH}.0); gl_Position = vec4(aP,0.,1.); }`;
const COMUN = `#version 300 es
precision highp float;
vec3 scr(vec3 a, vec3 b){ return 1.0-(1.0-a)*(1.0-b); }
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float ruido(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ return ruido(p)*0.55 + ruido(p*2.1+7.3)*0.3 + ruido(p*4.3+1.7)*0.15; }
`;
// ---- búfer de luz: todos los focos del instante en una sola pasada ----
const FS_LUZ = COMUN + `
in vec2 vS; uniform int uN; uniform vec4 uLp[40]; uniform vec4 uLc[40]; uniform vec3 uBal; out vec4 o;
void main(){ vec3 L = vec3(0.);
  for(int i=0;i<40;i++){ if(i>=uN) break; vec4 p=uLp[i]; vec4 c=uLc[i]; float d;
    if(p.z < -9000.0) d = length(vS-p.xy); else { vec2 ab=p.zw-p.xy; float t=clamp(dot(vS-p.xy,ab)/max(dot(ab,ab),0.001),0.,1.); d=length(vS-(p.xy+ab*t)); }
    L += c.rgb / (1.0 + d*d/(c.a*c.a)); }
  vec2 q=vS-uBal.xy; float a=atan(q.y,q.x), dist=length(q), w=0.;       // la baliza roja de la esclusa
  for(int k=0;k<2;k++){ float da=abs(mod(a-uBal.z-float(k)*3.14159265+3.14159265,6.2831853)-3.14159265); w+=pow(clamp(1.-da/0.34,0.,1.),1.5)*pow(clamp(1.-dist/360.,0.,1.),1.2); }
  L += w*1.9*vec3(1.,.16,.12) + vec3(1.,.2,.15)*1.2/(1.+dot(q,q)/144.);
  o = vec4(L/4.0,1.); }`;
// ---- el mapa: capa de abajo con fuego, cristal, muros y marco ----
const FS_FONDO = COMUN + `
in vec2 vS; in vec2 vUV; out vec4 o;
uniform sampler2D uBajo, uLab, uMasc, uCris, uLuz; uniform vec2 uCam, uPar, uRoto; uniform float uT; uniform vec3 uFu[8]; uniform float uFl[8];
const vec3 AMB = vec3(0.46,0.52,0.72);
void main(){
  ivec2 m = ivec2(floor(vS)+uCam); ivec2 mb = clamp(m+ivec2(uPar), ivec2(0), ivec2(1055,527));
  vec3 bajo = texelFetch(uBajo, mb, 0).rgb; vec2 pb = vec2(mb);
  float humo = 0.; vec3 llama = vec3(0.); float fa = 0.;
  for(int k=0;k<8;k++){ vec3 f=uFu[k]; vec2 p=pb-f.xy; float r=f.z*0.62; float fk=float(k);
    bajo *= 1.0 + uFl[k]*pow(max(0.,1.-length(p)/(f.z*4.6)),1.6)*vec3(1.,.7,.35);            // la luz del fuego tiembla sobre el suelo y el tubo
    if(abs(p.x) < r*2.6 && p.y < r*1.3 && p.y > -r*6.5){
      float x=p.x/r, y=-p.y/r;                                                                // y hacia arriba, 0 en la base
      float n=fbm(vec2(x*1.7+fk*7.3, y*1.15-uT*2.7)), n2=fbm(vec2(x*0.8-fk*3.1+uT*0.4, y*0.5-uT*1.1));
      float v=(n*1.3+0.42)*(1.0-max(y,0.)/(2.3+1.3*n2)) - abs(x+0.25*sin(y*1.3+uT*3.+fk))*(0.85+0.3*max(y,0.)) + 0.25*smoothstep(-0.6,0.3,-abs(y+0.1));
      v *= smoothstep(-1.1,-0.2,y);
      if(v>0.16){ vec3 c = v>0.95 ? vec3(1.,.96,.84) : v>0.76 ? vec3(1.,.84,.44) : v>0.58 ? vec3(.98,.6,.16) : v>0.42 ? vec3(.86,.3,.08) : v>0.28 ? vec3(.6,.14,.05) : vec3(.34,.07,.04); float al = v>0.42 ? 0.96 : v>0.28 ? 0.7 : 0.45; if(al>fa){ llama=c; fa=al; } }   // seis tonos de pixel art, como el fuego de la película
      float s=fbm(vec2(x*0.9+fk*5.+uT*0.2, y*0.55-uT*0.8)); humo = max(humo, s*smoothstep(1.2,3.,y)*(1.-smoothstep(4.,6.4,y))*clamp(1.-abs(x-0.25*y)/2.2,0.,1.));
    } }
  bajo = mix(bajo, vec3(.09,.1,.14), clamp(humo*0.75,0.,0.6)); bajo = mix(bajo, llama, fa);
  vec2 pr=pb-uRoto; float kr=1.+0.25*(0.5*sin(uT*39.)+0.3*sin(uT*71.)+0.2*sin(uT*17.));     // la rotura: el haz al aire late y escupe helio
  float he=fbm(vec2(pr.x*0.045-uT*0.9, pr.y*0.07+uT*0.25))*clamp(1.-length(pr-vec2(46.,22.))/70.,0.,1.)*step(0.,pr.x+10.);
  bajo = mix(bajo, vec3(.8,.9,.97), clamp(he*0.55-0.08,0.,0.3));
  bajo = scr(bajo, pow(clamp(1.-length(pr)/(16.*kr),0.,1.),1.3)*vec3(.9,1.,1.)); bajo = scr(bajo, pow(clamp(1.-length(pr)/44.,0.,1.),2.)*0.35*kr*vec3(.55,.9,1.));
  vec3 L = texture(uLuz, vUV).rgb*4.0;
  bajo = pow(pow(bajo, vec3(2.2))*(1.0+L*0.35), vec3(1./2.2));                               // lo de arriba ilumina el tubo a través del cristal
  vec3 col;
  if(m.x<0||m.y<0||m.x>1055||m.y>527){ o=vec4(0.02,0.03,0.05,1.); return; }
  vec4 mk = texelFetch(uMasc, m, 0); vec4 lab = texelFetch(uLab, m, 0); vec4 cr = texelFetch(uCris, m, 0);
  if(lab.a>0.5){
    vec3 mu = AMB + L; mu = mu/(1.+0.28*max(mu-1.,0.));
    col = pow(pow(lab.rgb, vec3(2.2))*mu, vec3(1./2.2));
    col = mix(col, lab.rgb*(0.86+0.14*sin(uT*7.+float(m.x)*0.21+float(m.y)*0.4)), mk.r);     // las pantallas laten
  } else {
    col = bajo*(1.-0.26*mk.b); col = scr(col, cr.rgb); col = mix(col, vec3(.5,.86,.9), cr.a);
    col = scr(col, clamp(L*0.05,0.,0.2)); if(mk.a>0.5) col = mix(col, vec3(.047,.063,.094), 0.65);
  }
  o = vec4(col,1.); }`;
// ---- personajes ----
const VS_SPR = `#version 300 es
in vec2 aP; uniform vec4 uCaja; uniform vec4 uRect; uniform vec2 uAtlas; uniform float uEsp; out vec2 vUV; out vec2 vS; out float vV;
void main(){ vec2 s = uCaja.xy + aP*uCaja.zw; vS = s; vV = aP.y; float u = uEsp>0.5 ? 1.0-aP.x : aP.x;
  vUV = (uRect.xy + vec2(u, aP.y)*uRect.zw)/uAtlas; gl_Position = vec4(s.x/@VW2@.0-1.0, 1.0-s.y/${VH / 2}.0, 0., 1.); }`;
const FS_SPR = COMUN + `
in vec2 vUV; in vec2 vS; in float vV; out vec4 o;
uniform sampler2D uTex, uNor, uMasc; uniform vec3 uLP[4]; uniform vec3 uLC[4]; uniform vec3 uAmb; uniform float uCalor, uAlfa, uEsp; uniform vec4 uTinte; uniform int uModo; uniform vec2 uCam;
uniform vec4 uBorde; uniform vec3 uHue; uniform vec4 uRect; uniform vec2 uAtlas;      // Borde por carga y giro de tono
vec3 aHSV(vec3 c){ vec4 K=vec4(0.,-1./3.,2./3.,-1.); vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g)); vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r)); float d=q.x-min(q.w,q.y); return vec3(abs(q.z+(q.w-q.y)/(6.*d+1e-10)),d/(q.x+1e-10),q.x); }
vec3 deHSV(vec3 c){ vec3 p=abs(fract(c.xxx+vec3(1.,2./3.,1./3.))*6.-3.); return c.z*mix(vec3(1.),clamp(p-1.,0.,1.),c.y); }
float alfaEn(vec2 p, vec2 lo, vec2 hi){ if(p.x<lo.x||p.y<lo.y||p.x>hi.x||p.y>hi.y) return 0.; return texture(uTex,p).a; }
float filo(vec2 uv, vec2 tx, vec2 lo, vec2 hi, float d){ return min(min(alfaEn(uv+vec2(tx.x*d,0.),lo,hi),alfaEn(uv-vec2(tx.x*d,0.),lo,hi)),min(alfaEn(uv+vec2(0.,tx.y*d),lo,hi),alfaEn(uv-vec2(0.,tx.y*d),lo,hi))) < 0.05 ? 1. : 0.; }
void main(){
  vec2 uv = uModo==1 ? vec2(vUV.x, vUV.y) : vUV; vec4 c = texture(uTex, uv); vec4 n4 = texture(uNor, uv);
  if(uModo==2){ float g = texelFetch(uMasc, ivec2(floor(vS)+uCam), 0).g; o = vec4(uTinte.rgb*c.a*uAlfa*g, 1.); return; }            // calcomanía: grietas sobre el cristal
  if(c.a<0.05) discard; vec3 rgb = c.rgb;
  if(uHue.z!=0.){ vec3 h=aHSV(rgb); float dh=abs(h.x-uHue.x); dh=min(dh,1.-dh); if(h.y>0.12 && (uHue.y>=0.5 || dh<=uHue.y)){ h.x=fract(h.x+uHue.z); rgb=deHSV(h); } }
  if(n4.a>0.75){ vec3 n = normalize(n4.rgb*2.-1.); if(uEsp>0.5) n.x=-n.x; vec3 base = pow(rgb, vec3(2.2)); vec3 acc = base*uAmb;
    for(int i=0;i<4;i++){ float k=uLP[i].z; if(k<=0.) continue; vec3 Lv = normalize(vec3(uLP[i].xy, 0.5)); float d = max(dot(n,Lv),0.);
      float dq = d>0.72 ? 1. : d>0.4 ? 0.55 : d>0.14 ? 0.2 : 0.; acc += base*uLC[i]*(k*dq)*1.15 + uLC[i]*(k*step(0.99,dq)*0.16); }
    float ca = clamp(-n.y-0.15,0.,1.); float cq = (ca>0.5 ? 1. : ca>0.2 ? 0.5 : 0.)*uCalor; acc += (base*0.8+0.05)*vec3(1.,.42,.12)*cq*0.55;   // el fuego de abajo
    acc = acc/(1.+0.9*max(acc-0.6,0.)); /* D995: la luz sumada se comprime antes */ rgb = pow(acc, vec3(1./2.2)); }
  if(n4.a>0.25) rgb = mix(rgb, uTinte.rgb, uTinte.a);
  if(uBorde.a>0. && uModo==0){ vec2 tx=1./uAtlas, lo=uRect.xy*tx, hi=(uRect.xy+uRect.zw)*tx; float f1=filo(uv,tx,lo,hi,1.);      // el texel de fuera lleva la luz de su carga
    if(uBorde.a<1.5) rgb = mix(rgb, uBorde.rgb, f1*0.8*min(uBorde.a,1.));
    else { float f2=(1.-f1)*filo(uv,tx,lo,hi,2.), f3=(1.-f1)*(1.-f2)*filo(uv,tx,lo,hi,3.); rgb = mix(rgb, uBorde.rgb, max(f1,f3)*0.85); rgb = mix(rgb, uBorde.rgb*0.18, f2*0.9); } }      // carga dos: contorno doble
  float al = c.a*uAlfa;
  if(uModo==1){ float g = texelFetch(uMasc, ivec2(floor(vS)+uCam), 0).g; al *= 0.32*pow(vV,1.2)*g; rgb *= 0.8; }                   // reflejo en el cristal
  o = vec4(rgb, al); }`;
// ---- efectos de suelo: manchas, anillos, discos ----
const VS_FX = `#version 300 es
in vec2 aPos; in vec2 aLoc; in vec4 aCol; in vec4 aPar; out vec2 vL; out vec4 vC; out vec4 vP;
void main(){ vL=aLoc; vC=aCol; vP=aPar; gl_Position = vec4(aPos.x/@VW2@.0-1.0, 1.0-aPos.y/${VH / 2}.0, 0., 1.); }`;
const FS_FX = COMUN + `
in vec2 vL; in vec4 vC; in vec4 vP; out vec4 o; uniform float uT; uniform int uOsc;
void main(){ float r = length(vL), f = 0.; int tipo = int(vP.x+0.5);
  if(tipo==0) f = pow(clamp(1.-r,0.,1.), vP.y);
  else if(tipo==1){ f = clamp(1.-abs(r-vP.y)/vP.z,0.,1.); if(vP.w>0.5){ float a=atan(vL.y,vL.x); f *= step(-0.2, sin(a*14.+uT*9.)); } }
  else if(tipo==2) f = step(r, vP.y);
  else if(tipo==4){ float s=(vL.x+1.)*0.5, w=mix(vP.y,1.,s), ay=abs(vL.y)/max(w,0.04); f = pow(clamp(1.-ay,0.,1.),vP.z)*smoothstep(1.,0.72,vL.x)*smoothstep(-1.,-0.55,vL.x)*mix(vP.w,1.,s); f += pow(clamp(1.-ay*2.4,0.,1.),2.)*smoothstep(1.,0.6,vL.x)*smoothstep(-0.6,0.4,vL.x)*0.6; }      // cápsula girada que se afila hacia la cola, con núcleo
  else if(tipo==5){ float s=(vL.x+1.)*0.5, ay=abs(vL.y)/max(s,0.001); if(ay<1.&&s<1.){ f=(0.3+0.7*pow(s,1.3))*smoothstep(1.,0.8,ay)*(0.85+0.15*sin(s*40.-uT*30.+vL.y*6.)); f+=smoothstep(0.09,0.,abs(s-vP.y))*1.3; f+=smoothstep(0.14,0.,1.-ay)*0.9*s; } }      // cono relleno con gradiente, frente en vP.y y bordes que brillan
  else if(tipo==6){ float ex=1.-abs(vL.x); f = pow(clamp(1.-abs(vL.y),0.,1.),vP.z)*smoothstep(0.,max(vP.y,0.001),ex)*(1.+0.25*sin(vL.x*vP.w-uT*25.)); }      // banda rellena con borde suave y textura que corre
  else if(tipo==7){ f = pow(clamp(1.-abs(vL.y),0.,1.),vP.z)*smoothstep(0.,max(vP.y,0.001),1.-abs(vL.x)); }      // banda lisa, sin textura ni latido, para sombras
  else if(tipo==3){ float a=atan(vL.y,vL.x); float rr = vP.y + 0.035*sin(a*9.+uT*40.)+0.03*sin(a*23.-uT*31.); f = clamp(1.-abs(r-rr)/vP.z,0.,1.); f = max(f, pow(clamp(1.-abs(r-rr)/(vP.z*5.),0.,1.),2.)*0.5); }
  if(uOsc==1) o = vec4(0.,0.,0., vC.a*f); else o = vec4(vC.rgb*vC.a*f, 1.); }`;
// ---- líneas con resplandor: relámpagos, crestas, trazas, avisos ----
const VS_LIN = `#version 300 es
in vec2 aPos; in vec4 aAB; in vec4 aCol; in vec4 aW; out vec2 vS; out vec4 vAB; out vec4 vC; out vec4 vW;
void main(){ vS=aPos; vAB=aAB; vC=aCol; vW=aW; gl_Position = vec4(aPos.x/@VW2@.0-1.0, 1.0-aPos.y/${VH / 2}.0, 0., 1.); }`;
const FS_LIN = COMUN + `
in vec2 vS; in vec4 vAB; in vec4 vC; in vec4 vW; out vec4 o;
void main(){ vec2 p=floor(vS)+0.5, ab=vAB.zw-vAB.xy; float t=clamp(dot(p-vAB.xy,ab)/max(dot(ab,ab),0.001),0.,1.); float d=length(p-(vAB.xy+ab*t));
  float w=vW.x, g=vW.y; float nuc = step(d, w*0.5); float res = pow(clamp(1.-d/(w*g+0.5),0.,1.),2.)*0.55;
  if(vW.z>0.){ float s=t*length(ab); if(mod(s-vW.w, vW.z*2.) > vW.z){ nuc=0.; res*=0.3; } }
  o = vec4((vC.rgb*res + mix(vC.rgb, vec3(1.), 0.72)*nuc)*vC.a, 1.); }`;
const VS_PUN = `#version 300 es
in vec2 aPos; in vec4 aCol; in float aTam; out vec4 vC;
void main(){ vC=aCol; gl_PointSize=aTam; gl_Position = vec4((floor(aPos.x)+0.5*aTam)/@VW2@.0-1.0, 1.0-(floor(aPos.y)+0.5*aTam)/${VH / 2}.0, 0., 1.); }`;
const FS_PUN = `#version 300 es
precision highp float; in vec4 vC; out vec4 o; void main(){ o = vec4(vC.rgb*vC.a, 1.); }`;
// ---- haces de la máquina y rayos de choque, calculados píxel a píxel ----
// sólidos. Triángulos de color con su alfa, que se pintan entre los personajes según su orden (la y del suelo).
// Sirven para lo que tiene cuerpo y no es luz, como una hoja, una guarda o una media luna rellena. Con luz = 1 suman como las manchas, pero sin núcleo blanco.
const VS_SOL = `#version 300 es
in vec2 aPos; in vec4 aCol; out vec4 vC;
void main(){ vC=aCol; gl_Position = vec4(aPos.x/@VW2@.0-1.0, 1.0-aPos.y/${VH / 2}.0, 0., 1.); }`;
const FS_SOL = `#version 300 es
precision highp float; in vec4 vC; out vec4 o; uniform int uLuz;
void main(){ if(uLuz==1) o = vec4(vC.rgb*vC.a, 1.); else o = vC; }`;
const VS_HAZ = `#version 300 es
in vec2 aPos; out vec2 vS; void main(){ vS=aPos; gl_Position = vec4(aPos.x/@VW2@.0-1.0, 1.0-aPos.y/${VH / 2}.0, 0., 1.); }`;
const FS_HAZ = COMUN + `
in vec2 vS; out vec4 o; uniform vec4 uAB; uniform float uT, uEdad, uOff, uSem, uLargo; uniform int uTipo; uniform sampler2D uMasc; uniform vec2 uCam; uniform float uRefl, uAmbar;
const vec3 AZUL=vec3(.25,.55,1.), CIAN=vec3(.55,.94,1.), ROSA=vec3(1.,.36,.7), VIOL=vec3(.62,.42,1.);
void main(){ vec2 p=floor(vS)+0.5, ab=uAB.zw-uAB.xy; float L=length(ab); vec2 u=ab/L; vec2 q=p-uAB.xy; float s=clamp(dot(q,u),0.,L); float d=length(q-u*s); float lado=dot(q, vec2(-u.y,u.x));
  vec3 acc=vec3(0.); float t=uT, sem=uSem;
  if(uTipo==0){                                                                               // haz de protones
    float frente=L*min(1.,uEdad/0.07), ap = uOff<0. ? 1. : max(0.,1.-uOff/0.24);
    float vivo = step(s, frente); if(uOff>=0.) vivo *= step(uOff/0.24*0.95, 0.5+0.5*sin(s*0.23+sem*3.+uOff*26.));
    float n1=sin(s*0.055-t*11.+sem), n2=sin(s*0.19+t*27.+sem*2.), n3=sin(s*0.47-t*46.+sem);
    float w=(1.+0.24*n1+0.14*n2+0.07*n3)*(0.55+0.45*ap); float parp=0.84+0.16*hash(vec2(floor(t*30.),sem));
    if(uRefl>0.5){ float g=texelFetch(uMasc, ivec2(floor(vS)+uCam),0).g; o=vec4((uAmbar>0.5?CIAN.zyx:CIAN)*pow(clamp(1.-d/(4.5*w),0.,1.),1.5)*0.34*ap*parp*vivo*g,1.); return; }
    acc = scr(acc, AZUL*pow(clamp(1.-d/(26.*w),0.,1.),2.4)*0.42*ap*parp*vivo);
    acc = scr(acc, CIAN*pow(clamp(1.-d/(9.5*w),0.,1.),1.6)*0.85*ap*parp*vivo);
    float lf=(4.4+1.5*n1)*sin(s*0.13-t*34.+sem); if(abs(lado-lf)<0.75 && d<8.) acc = mix(acc, vec3(.8,.97,1.), 0.75*ap*vivo);       // dos filamentos en hélice
    lf=(4.4+1.5*n1)*sin(s*0.13-t*34.+3.14159+sem); if(abs(lado-lf)<0.75 && d<8.) acc = mix(acc, vec3(.6,.9,1.), 0.5*ap*vivo);
    if(d<2.8*w) acc = mix(acc, CIAN, vivo); if(d<1.55*w) acc = mix(acc, vec3(1.), vivo);
    float cu=clamp(1.-abs(mod(s-t*760.,30.)-15.)/6.,0.,1.)*vivo;                                // paquetes de protones
    acc = scr(acc, vec3(cu*clamp(1.-d/5.,0.,1.)*0.95*ap)); acc = scr(acc, vec3(cu*pow(clamp(1.-d/12.,0.,1.),2.)*0.5*ap));
    if(uEdad<0.12){ float dh=length(p-(uAB.xy+u*frente)); acc = scr(acc, vec3(pow(clamp(1.-dh/18.,0.,1.),1.4)*(1.-uEdad/0.12*0.5))); }
  } else {                                                                                    // rayo que nace de un choque
    float ed=uEdad, tc=uOff, crec=min(1.,ed/tc), ap = ed<tc+0.2 ? 1. : max(0.,1.-(ed-tc-0.2)/0.18); if(ed>tc+0.15) ap *= 0.55+0.45*hash(vec2(floor(t*40.),sem));
    float lg=uLargo*crec; float dentro = step(dot(q,u), lg); float s2=min(s,lg); d = length(q-u*s2); float tau=s2/uLargo;
    float n1=sin(s2*0.09-t*16.+sem), n2=sin(s2*0.27-t*37.+sem*2.);
    float an=(3.8*pow(1.-tau,0.8)+0.8)*(1.+0.3*n1+0.15*n2)*ap; vec3 tono=clamp(mix(ROSA,VIOL,tau)+0.1*sin(s2*0.2-t*25.),0.,1.);
    if(uRefl>0.5){ float g=texelFetch(uMasc, ivec2(floor(vS)+uCam),0).g; o=vec4(tono*pow(clamp(1.-d/3.5,0.,1.),1.5)*0.26*ap*g,1.); return; }
    acc = scr(acc, tono*pow(clamp(1.-d/(22.-10.*tau),0.,1.),2.2)*0.5*ap);
    float env=(5.+5.*tau)*(1.-tau*tau*tau);
    float lf=env*sin(s2*0.21-t*42.+sem); if(abs(lado-lf)<0.8 && d<13. && s2>4. && dot(q,u)<lg-1.) acc = mix(acc, vec3(.86,.7,1.), 0.8*ap);
    lf=env*sin(s2*0.21-t*42.+2.1+sem); if(abs(lado-lf)<0.8 && d<13. && s2>4. && dot(q,u)<lg-1.) acc = mix(acc, vec3(1.,.75,.92), 0.6*ap);
    if(d<an+1.4*ap) acc = tono; if(d<an) acc = vec3(1.,.86,.95); if(d<an*0.52) acc = vec3(1.);
    vec2 pt=uAB.xy+u*lg; float dh=length(p-pt); if(crec<1.) acc = scr(acc, vec3(1.,.85,.95)*pow(clamp(1.-dh/15.,0.,1.),1.4)*0.95); acc = scr(acc, VIOL*pow(clamp(1.-dh/10.,0.,1.),2.)*0.6*ap);
  }
  o = vec4(uAmbar>0.5 ? acc.zyx*vec3(1.,0.86,0.72) : acc,1.); }`;      // la Descarga del físico es el mismo haz en ámbar
// ---- resplandor y salida ----
const FS_CLARO = COMUN + `in vec2 vUV; out vec4 o; uniform sampler2D uTex; void main(){ o = vec4(max(texture(uTex,vUV).rgb-0.72,0.)/0.28,1.); }`;
const FS_BORR = COMUN + `in vec2 vUV; out vec4 o; uniform sampler2D uTex; uniform vec2 uDir;
void main(){ vec3 c=texture(uTex,vUV).rgb*0.227; c+=(texture(uTex,vUV+uDir*1.385).rgb+texture(uTex,vUV-uDir*1.385).rgb)*0.316; c+=(texture(uTex,vUV+uDir*3.23).rgb+texture(uTex,vUV-uDir*3.23).rgb)*0.0703; o=vec4(c,1.); }`;
const FS_FINAL = COMUN + `in vec2 vUV; out vec4 o; uniform sampler2D uTex, uB1, uB2; uniform float uDestello, uJefe; uniform vec3 uDano; uniform vec4 uL0, uL1, uL2, uL3, uHo, uOg0, uOg1, uOs, uZo;      /* uHo agujero negro, uOg onda gravitacional, uOs luz del mundo. Son de las ultis de la ola 11 */
// Lente: lo muy pesado deforma lo que tiene detrás. Cada lente es centro, radio y fuerza, en píxeles internos.
vec2 lente(vec2 p, vec4 L){ if(L.z<=0.) return vec2(0.); vec2 d=p-L.xy; float r=length(d), k=clamp(1.-r/L.z,0.,1.); return -d/max(r,0.001)*L.w*k*k*(1.-k)*6.75; }
void main(){ vec2 p=vec2(vUV.x*@VW@.0,(1.-vUV.y)*${VH}.0); vec2 q=lente(p,uL0)+lente(p,uL1)+lente(p,uL2)+lente(p,uL3);
  vec2 q0=q;
  if(uHo.w>0.){ vec2 d=p-uHo.xy; float r=max(length(d),0.5), a=uHo.w*uHo.w/r*smoothstep(uHo.w*9.,uHo.w*2.5,r); q-=d/r*min(a,r+uHo.w); }      // lente de Einstein: la luz se curva hacia la masa y lo de detrás asoma por el borde
  if(uOg0.z!=0.){ vec2 d=p-uOg0.xy; float r=length(d), h=uOg0.z*sin(6.2832*r/uOg0.w-uOg1.x)*smoothstep(uOg1.y,uOg1.y-uOg0.w*0.8,r)*clamp(r/24.,0.,1.); vec2 e=p-vec2(@VW2@.0,${VH / 2}.0); float cs=cos(2.*uOg1.z), sn=sin(2.*uOg1.z); q+=0.5*h*vec2(e.x*cs+e.y*sn, e.x*sn-e.y*cs); }      // onda gravitacional: estira un eje y encoge el otro
  vec2 qc=q0+(q-q0)*0.18;
  if(uZo.z>0.) q-=(p-uZo.xy)*(1.-1./uZo.z);      // el espacio que se estira por igual en todas direcciones
  vec2 uv=vUV+vec2(q.x/@VW@.0,-q.y/${VH}.0);
  vec3 c=texture(uTex,uv).rgb; { if(dot(qc,qc)>0.02){ c.r=texture(uTex,uv+vec2(qc.x/@VW@.0,-qc.y/${VH}.0)*0.14).r; c.b=texture(uTex,uv-vec2(qc.x/@VW@.0,-qc.y/${VH}.0)*0.14).b; } } if(uOs.w>0.){ float lu=dot(c,vec3(.3,.5,.2)); c*=mix(vec3(1.),uOs.rgb,uOs.w*(1.-smoothstep(.35,.85,lu))); } /* baja lo oscuro y respeta lo que brilla, que es la ulti */ c=scr(c,texture(uB1,vUV).rgb*0.34); c=scr(c,texture(uB2,vUV).rgb*0.3);
  c=scr(c, vec3(.92,.98,1.)*uDestello); if(uHo.z>0.) c*=smoothstep(uHo.z*0.9,uHo.z*1.06,length(p-uHo.xy)); c=clamp(c,0.,1.); float g=dot(c,vec3(.2126,.7152,.0722));
  c=c*0.62+c*c*(3.-2.*c)*0.38; c+=pow(1.-g,3.)*vec3(0.,.01,.03)+pow(g,3.)*vec3(.02,.008,-.01);
  float vi=length((vUV-0.5)/vec2(0.7,0.82)); c*=1.-0.34*pow(clamp(vi-0.6,0.,1.),1.5);
  c=mix(c, c*vec3(0.98,0.8,0.78)*0.88, uJefe*0.6); c=mix(c, vec3(0.5,0.05,0.04), clamp(vi*vi*1.3-0.3,0.,1.)*uJefe*0.5);      // con un jefe en la sala salta la alarma: todo baja de luz y los bordes se van al rojo de la baliza
  c=mix(c, uDano, clamp(vi*vi*1.6-0.15,0.,1.)*uDano.r*0.55*step(0.01,uDano.r));
  o=vec4(c,1.); }`;

class Pintor {
  constructor(lienzo, meta, imgs) {
    const gl = this.gl = lienzo.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('Este navegador no tiene WebGL2');
    this.lienzo = lienzo; this.meta = meta; this.llamadas = 0;
    this.programas();
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    this.t = {}; for (const k of ['bajo', 'lab', 'mascaras', 'cristal', 'atlas', 'atlas_n']) this.t[k] = this.textura(imgs[k]);
    this.pags = (meta.paginas || [meta.atlas]).map((d, i) => i ? { c: this.textura(imgs['atlas_p' + i]), n: this.textura(imgs['atlas_p' + i + '_n']), w: d[0], h: d[1] } : { c: this.t.atlas, n: this.t.atlas_n, w: d[0], h: d[1] });      
    this.cuad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.cuad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    this.unit = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.unit); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]), gl.STATIC_DRAW);
    this.din = gl.createBuffer();
    this.destinos();
    this.fx = { luz: new Float32Array(12 * 6 * 1800), nl: 0, osc: new Float32Array(12 * 6 * 300), no: 0 };
    this.lin = new Float32Array(14 * 6 * 5000); this.nLin = 0; this.pun = new Float32Array(7 * 5000); this.nPun = 0;
    this.focos = []; this.sprites = []; this.haces = []; this.calcos = [];
    this.sol = new Float32Array(6 * 3 * 7000); this.nSol = 0; this.solL = []; this.solTmp = new Float32Array(6 * 3 * 7000);      // sólidos
    this.uLp = new Float32Array(160); this.uLc = new Float32Array(160);
  }
  // Lo que depende del ancho virtual: los sombreadores, que lo llevan escrito dentro (@VW@), y los destinos intermedios. reancho() los rehace cuando VW cambia
  programas() { const P = (vs, fs) => this.programa(vs, fs);
    this.pLuz = P(VS_PANT, FS_LUZ); this.pFondo = P(VS_PANT, FS_FONDO); this.pSpr = P(VS_SPR, FS_SPR); this.pFx = P(VS_FX, FS_FX); this.pLin = P(VS_LIN, FS_LIN);
    this.pPun = P(VS_PUN, FS_PUN); this.pHaz = P(VS_HAZ, FS_HAZ); this.pClaro = P(VS_PANT, FS_CLARO); this.pBorr = P(VS_PANT, FS_BORR); this.pFinal = P(VS_PANT, FS_FINAL); this.pSol = P(VS_SOL, FS_SOL); }
  destinos() { const gl = this.gl; this.rtL = this.destino(VW / 2, VH / 2, gl.LINEAR); this.rtS = this.destino(VW, VH, gl.NEAREST);
    this.rtA = this.destino(VW / 2, VH / 2, gl.LINEAR); this.rtB = this.destino(VW / 2, VH / 2, gl.LINEAR); this.rtC = this.destino(VW / 4, VH / 4, gl.LINEAR); this.rtD = this.destino(VW / 4, VH / 4, gl.LINEAR); }
  reancho() { const gl = this.gl;
    for (const k of ['pLuz', 'pFondo', 'pSpr', 'pFx', 'pLin', 'pPun', 'pHaz', 'pClaro', 'pBorr', 'pFinal', 'pSol']) { const q = this[k]; if (q && q.p) gl.deleteProgram(q.p); }
    for (const k of ['rtL', 'rtS', 'rtA', 'rtB', 'rtC', 'rtD']) { const q = this[k]; if (q) { gl.deleteFramebuffer(q.f); gl.deleteTexture(q.t); } }
    this.programas(); this.destinos(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
  programa(vs, fs) {
    const gl = this.gl, c = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) + '\n' + src.split('\n').slice(0, 6).join('\n')); return s; };
    const pon = (q) => q.split('@VW2@').join(String(VW / 2)).split('@VW@').join(String(VW));      /* el ancho virtual de ahora, escrito en el sombreador */
    const p = gl.createProgram(), sv = c(gl.VERTEX_SHADER, pon(vs)), sf = c(gl.FRAGMENT_SHADER, pon(fs)); gl.attachShader(p, sv); gl.attachShader(p, sf); gl.linkProgram(p); gl.deleteShader(sv); gl.deleteShader(sf);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const inf = gl.getActiveUniform(p, i); const nom = inf.name.replace('[0]', ''); u[nom] = gl.getUniformLocation(p, inf.name); }
    const a = {}; const na = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES);
    for (let i = 0; i < na; i++) { const inf = gl.getActiveAttrib(p, i); a[inf.name] = gl.getAttribLocation(p, inf.name); }
    return { p, u, a };
  }
  textura(img) { const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
  destino(w, h, filtro) { const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filtro); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filtro); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { f, t, w, h }; }
  // ----- lo que el juego encola en cada fotograma -----
  lente(x, y, r, s) { if (this.lentes.length < 4) this.lentes.push([x, y, r, s]); }
  hueco(x, y, rs, te) { (this.post = this.post || {}).ho = [x, y, rs, te]; }      // Sombra negra de radio rs y lente de radio de Einstein te, en píxeles internos
  ondaG(cx, cy, h, lam, fase, alc, pol) { (this.post = this.post || {}).og = [cx, cy, h, lam, fase, alc, pol || 0]; }      // estira y encoge la pantalla con amplitud h desde (cx, cy) hasta el frente alc
  zoom(cx, cy, k) { (this.post = this.post || {}).zo = [cx, cy, k]; }      // amplía la pantalla k veces alrededor de (cx, cy)
  oscuro(r, g, b, k) { (this.post = this.post || {}).os = [r, g, b, k]; }      // baja y tiñe la luz del mundo antes del resplandor
  limpia() { this.post = { ho: null, og: null, os: null, zo: null }; this.lentes = []; this.fx.nl = this.fx.no = this.nLin = this.nPun = 0; this.focos.length = 0; this.sprites.length = 0; this.haces.length = 0; this.calcos.length = 0; this.nSol = 0; this.solL.length = 0; }
  foco(x, y, r, col, fz, x2, y2) { this.focos.push(x, y, x2 === undefined ? -9999 : x2, y2 === undefined ? 0 : y2, col[0] * fz, col[1] * fz, col[2] * fz, r); }
  efecto(osc, cx, cy, rx, ry, col, al, tipo, p1, p2, p3) {
    const b = osc ? this.fx.osc : this.fx.luz; let n = osc ? this.fx.no : this.fx.nl; if ((n + 1) * 72 > b.length) return;
    const Q = [-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]; let i = n * 72;
    for (let k = 0; k < 6; k++) { const lx = Q[k * 2], ly = Q[k * 2 + 1]; b[i++] = cx + lx * rx; b[i++] = cy + ly * ry; b[i++] = lx; b[i++] = ly; b[i++] = col[0]; b[i++] = col[1]; b[i++] = col[2]; b[i++] = al; b[i++] = tipo; b[i++] = p1 || 0; b[i++] = p2 || 0; b[i++] = p3 || 0; }
    if (osc) this.fx.no++; else this.fx.nl++;
  }
  efectoR(cx, cy, ux, uy, hl, hw, col, al, tipo, p1, p2, p3) {      // como efecto, pero el cuadro gira con (ux, uy). x local a lo largo, y a lo ancho
    const b = this.fx.luz; let n = this.fx.nl; if ((n + 1) * 72 > b.length) return; const Q = [-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]; let i = n * 72; const nx = -uy, ny = ux;
    for (let k = 0; k < 6; k++) { const lx = Q[k * 2], ly = Q[k * 2 + 1]; b[i++] = cx + ux * lx * hl + nx * ly * hw; b[i++] = cy + uy * lx * hl + ny * ly * hw; b[i++] = lx; b[i++] = ly; b[i++] = col[0]; b[i++] = col[1]; b[i++] = col[2]; b[i++] = al; b[i++] = tipo; b[i++] = p1 || 0; b[i++] = p2 || 0; b[i++] = p3 || 0; }
    this.fx.nl++;
  }
  sombraR(cx, cy, ux, uy, hl, hw, al, fd, pot) {      // banda oscura girada en el suelo, como efectoR tipo 6 pero en la capa que oscurece
    const b = this.fx.osc; let n = this.fx.no; if (al <= 0.01 || (n + 1) * 72 > b.length) return; const Q = [-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]; let i = n * 72; const nx = -uy, ny = ux;
    for (let k = 0; k < 6; k++) { const lx = Q[k * 2], ly = Q[k * 2 + 1]; b[i++] = cx + ux * lx * hl + nx * ly * hw; b[i++] = cy + uy * lx * hl + ny * ly * hw; b[i++] = lx; b[i++] = ly; b[i++] = 0; b[i++] = 0; b[i++] = 0; b[i++] = al; b[i++] = 7; b[i++] = fd || 0.3; b[i++] = pot || 0.7; b[i++] = 0; }
    this.fx.no++;
  }
  mancha(cx, cy, rx, ry, col, al, pot) { this.efecto(false, cx, cy, rx, ry, col, al, 0, pot || 2); }
  sombra(cx, cy, rx, ry, al) { this.efecto(true, cx, cy, rx * 1.14, ry * 1.14, [0, 0, 0], al, 0, 0.7); }
  anillo(cx, cy, r, grosor, col, al, trazos) { const R = r + grosor + 2; this.efecto(false, cx, cy, R, R * this.meta.SE, col, al, 1, r / R, grosor / R, trazos ? 1 : 0); }
  anilloVivo(cx, cy, r, grosor, col, al) { const R = r + grosor * 6 + 4; this.efecto(false, cx, cy, R, R * this.meta.SE, col, al, 3, r / R, grosor / R); }
  disco(cx, cy, r, col, al) { this.efecto(false, cx, cy, r, r * this.meta.SE, col, al, 2, 1); }
  linea(x0, y0, x1, y1, ancho, col, al, brillo, trazo, fase) {
    if ((this.nLin + 1) * 84 > this.lin.length) return; const b = this.lin; let i = this.nLin * 84; const g = brillo === undefined ? 3 : brillo, m = ancho * g + 2;
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy * m, ny = ux * m, ex = ux * m, ey = uy * m;
    const V = [x0 - ex + nx, y0 - ey + ny, x0 - ex - nx, y0 - ey - ny, x1 + ex + nx, y1 + ey + ny, x1 + ex + nx, y1 + ey + ny, x0 - ex - nx, y0 - ey - ny, x1 + ex - nx, y1 + ey - ny];
    for (let k = 0; k < 6; k++) { b[i++] = V[k * 2]; b[i++] = V[k * 2 + 1]; b[i++] = x0; b[i++] = y0; b[i++] = x1; b[i++] = y1; b[i++] = col[0]; b[i++] = col[1]; b[i++] = col[2]; b[i++] = al; b[i++] = ancho; b[i++] = g; b[i++] = trazo || 0; b[i++] = fase || 0; }
    this.nLin++;
  }
  // sólidos. orden es la y del suelo en el mapa (la misma que la de los personajes). tri pone un triángulo con un color y un alfa por vértice.
  solido(orden, luz) { const it = { orden, luz: luz ? 1 : 0, i0: this.nSol, n: 0 }; this.solL.push(it); return it; }
  tri(it, x0, y0, c0, a0, x1, y1, c1, a1, x2, y2, c2, a2) { if ((this.nSol + 3) * 6 > this.sol.length) return; const b = this.sol; let i = this.nSol * 6;
    b[i++] = x0; b[i++] = y0; b[i++] = c0[0]; b[i++] = c0[1]; b[i++] = c0[2]; b[i++] = a0; b[i++] = x1; b[i++] = y1; b[i++] = c1[0]; b[i++] = c1[1]; b[i++] = c1[2]; b[i++] = a1; b[i++] = x2; b[i++] = y2; b[i++] = c2[0]; b[i++] = c2[1]; b[i++] = c2[2]; b[i++] = a2;
    this.nSol += 3; it.n += 3; }
  // una cinta entre dos filas de puntos A y B, con color y alfa por punto (ca, cb son [r, g, b, a]). Cada tramo puede llevar su propio orden (ord(i))
  tira(A, B, ca, cb, orden, luz) { const n = Math.min(A.length, B.length); let it = null, oi = null;
    for (let i = 1; i < n; i++) { const o = typeof orden === 'function' ? orden(i) : orden; if (!it || o !== oi) { it = this.solido(o, luz); oi = o; }
      const A0 = A[i - 1], A1 = A[i], B0 = B[i - 1], B1 = B[i], a0 = ca[i - 1], a1 = ca[i], b0 = cb[i - 1], b1 = cb[i];
      this.tri(it, A0[0], A0[1], a0, a0[3], A1[0], A1[1], a1, a1[3], B0[0], B0[1], b0, b0[3]); this.tri(it, B0[0], B0[1], b0, b0[3], A1[0], A1[1], a1, a1[3], B1[0], B1[1], b1, b1[3]); } }
  // un abanico: el primer punto es el centro
  abanico(P, C, orden, luz) { const it = this.solido(orden, luz); for (let i = 2; i < P.length; i++) this.tri(it, P[0][0], P[0][1], C[0], C[0][3], P[i - 1][0], P[i - 1][1], C[i - 1], C[i - 1][3], P[i][0], P[i][1], C[i], C[i][3]); }
  pintaSol(L, i0, i1) {      // vuelca los sólidos L[i0..i1) seguidos, en tandas del mismo modo
    const gl = this.gl, P = this.pSol, T = this.solTmp; let n = 0; const tandas = [];
    for (let k = i0; k < i1; k++) { const it = L[k]; if (!it.n) continue; T.set(this.sol.subarray(it.i0 * 6, (it.i0 + it.n) * 6), n * 6); const u = tandas[tandas.length - 1]; if (u && u.luz === it.luz) u.n += it.n; else tandas.push({ luz: it.luz, i: n, n: it.n }); n += it.n; }
    if (!n) return false; gl.useProgram(P.p); gl.bindBuffer(gl.ARRAY_BUFFER, this.din); gl.bufferData(gl.ARRAY_BUFFER, T.subarray(0, n * 6), gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(P.a.aPos); gl.vertexAttribPointer(P.a.aPos, 2, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(P.a.aCol); gl.vertexAttribPointer(P.a.aCol, 4, gl.FLOAT, false, 24, 8);
    for (const u of tandas) { if (u.luz) gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); else gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.uniform1i(P.u.uLuz, u.luz); gl.drawArrays(gl.TRIANGLES, u.i, u.n); this.llamadas++; }
    gl.disableVertexAttribArray(P.a.aCol); return true; }
  punto(x, y, col, al, tam) { if ((this.nPun + 1) * 7 > this.pun.length) return; const b = this.pun; let i = this.nPun * 7; b[i++] = x; b[i++] = y; b[i++] = col[0]; b[i++] = col[1]; b[i++] = col[2]; b[i++] = al; b[i++] = tam || 1; this.nPun++; }
  // ----- un fotograma -----
  pinta(E) {
    const gl = this.gl, M = this.meta; this.llamadas = 0;
    const cx = Math.round(E.camx), cy = Math.round(E.camy), px = Math.round((cx + VW / 2 - M.W / 2) * M.PARALAJE), py = Math.round((cy + VH / 2 - M.H / 2) * M.PARALAJE);
    const pant = (p) => { gl.bindBuffer(gl.ARRAY_BUFFER, this.cuad); gl.enableVertexAttribArray(p.a.aP); gl.vertexAttribPointer(p.a.aP, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 6); this.llamadas++; };
    const tex = (u, t, n) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, n); };
    const a = (rt) => { gl.bindFramebuffer(gl.FRAMEBUFFER, rt ? rt.f : null); gl.viewport(0, 0, rt ? rt.w : this.lienzo.width, rt ? rt.h : this.lienzo.height); };
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    // 1. luz
    a(this.rtL); gl.useProgram(this.pLuz.p); const nf = Math.min(40, this.focos.length / 8);
    for (let i = 0; i < nf; i++) { for (let k = 0; k < 4; k++) { this.uLp[i * 4 + k] = this.focos[i * 8 + k]; this.uLc[i * 4 + k] = this.focos[i * 8 + 4 + k]; } }
    gl.uniform1i(this.pLuz.u.uN, nf); gl.uniform4fv(this.pLuz.u.uLp, this.uLp); gl.uniform4fv(this.pLuz.u.uLc, this.uLc);
    gl.uniform3f(this.pLuz.u.uBal, M.baliza[0] - cx, M.baliza[1] - cy, (25 + E.t * 190) * Math.PI / 180); pant(this.pLuz);
    // 2. mapa
    a(this.rtS); let p = this.pFondo; gl.useProgram(p.p); tex(p.u.uBajo, this.t.bajo, 0); tex(p.u.uLab, this.t.lab, 1); tex(p.u.uMasc, this.t.mascaras, 2); tex(p.u.uCris, this.t.cristal, 3); tex(p.u.uLuz, this.rtL.t, 4);
    gl.uniform2f(p.u.uCam, cx, cy); gl.uniform2f(p.u.uPar, px, py); gl.uniform2f(p.u.uRoto, M.roto[0], M.roto[1]); gl.uniform1f(p.u.uT, E.t);
    const fu = new Float32Array(24), fl = new Float32Array(8);
    for (let k = 0; k < 8; k++) { fu[k * 3] = M.fuegos[k][0]; fu[k * 3 + 1] = M.fuegos[k][1]; fu[k * 3 + 2] = M.fuegos[k][2]; fl[k] = 0.26 * (0.5 * Math.sin(E.t * 17 + k * 2.3) + 0.3 * Math.sin(E.t * 31 + k * 5.1) + 0.2 * Math.sin(E.t * 7.3 + k * 1.7)); }
    gl.uniform3fv(p.u.uFu, fu); gl.uniform1fv(p.u.uFl, fl); pant(p);
    // 3. suelo: sombras, calcomanías, anillos, manchas
    gl.enable(gl.BLEND);
    const lote = (prog, buf, n, tam, attrs, modo, cuenta) => { if (!n) return; gl.bindBuffer(gl.ARRAY_BUFFER, this.din); gl.bufferData(gl.ARRAY_BUFFER, buf.subarray(0, n * tam), gl.DYNAMIC_DRAW); let off = 0;
      for (const [nom, c] of attrs) { const loc = prog.a[nom]; if (loc >= 0 && loc !== undefined) { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, c, gl.FLOAT, false, tam / cuenta * 4, off * 4); } off += c; }
      gl.drawArrays(modo, 0, n * cuenta); this.llamadas++; };
    p = this.pFx; gl.useProgram(p.p); gl.uniform1f(p.u.uT, E.t); const AFX = [['aPos', 2], ['aLoc', 2], ['aCol', 4], ['aPar', 4]];
    gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); gl.uniform1i(p.u.uOsc, 1); lote(p, this.fx.osc, this.fx.no, 72, AFX, gl.TRIANGLES, 6);
    const SCR = () => gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
    // calcomanías con el sombreador de personajes
    const S = this.pSpr; gl.useProgram(S.p); tex(S.u.uTex, this.t.atlas, 0); tex(S.u.uNor, this.t.atlas_n, 1); tex(S.u.uMasc, this.t.mascaras, 2); gl.uniform2f(S.u.uAtlas, M.atlas[0], M.atlas[1]); gl.uniform2f(S.u.uCam, cx, cy);
    let pAct = 0; const pag = (p) => { p = p || 0; if (p === pAct) return; const P = this.pags[p]; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, P.c); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, P.n); gl.uniform2f(S.u.uAtlas, P.w, P.h); pAct = p; };      /* Cada cuadro desde su página. Solo cambia de textura cuando cambia de página */
    gl.bindBuffer(gl.ARRAY_BUFFER, this.unit); gl.enableVertexAttribArray(S.a.aP); gl.vertexAttribPointer(S.a.aP, 2, gl.FLOAT, false, 0, 0);
    SCR(); gl.uniform1i(S.u.uModo, 2); gl.uniform1f(S.u.uEsp, 0);
    for (const c of this.calcos) { const f = M.frames[c.f]; if (!f) continue; pag(f.p); gl.uniform4f(S.u.uRect, f.x, f.y, f.w, f.h); gl.uniform4f(S.u.uCaja, Math.round(c.x - f.px), Math.round(c.y - f.py), f.w, f.h); gl.uniform4f(S.u.uTinte, c.col[0], c.col[1], c.col[2], 1); gl.uniform1f(S.u.uAlfa, c.al); gl.drawArrays(gl.TRIANGLES, 0, 6); this.llamadas++; }
    gl.useProgram(p.p); gl.uniform1i(p.u.uOsc, 0); SCR(); lote(p, this.fx.luz, this.fx.nl, 72, AFX, gl.TRIANGLES, 6);
    // 4. haces y rayos
    const H = this.pHaz; gl.useProgram(H.p); tex(H.u.uMasc, this.t.mascaras, 2); gl.uniform2f(H.u.uCam, cx, cy); gl.uniform1f(H.u.uT, E.t);
    const hb = new Float32Array(12);
    for (const h of this.haces) {
      for (let refl = 1; refl >= 0; refl--) {
        const oy = refl ? 15 : 0, m = 34, dx = h.x1 - h.x0, dy = h.y1 - h.y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy * m, ny = ux * m, ex = ux * m, ey = uy * m;
        const V = [h.x0 - ex + nx, h.y0 - ey + ny, h.x0 - ex - nx, h.y0 - ey - ny, h.x1 + ex + nx, h.y1 + ey + ny, h.x1 + ex + nx, h.y1 + ey + ny, h.x0 - ex - nx, h.y0 - ey - ny, h.x1 + ex - nx, h.y1 + ey - ny];
        for (let k = 0; k < 6; k++) { hb[k * 2] = V[k * 2]; hb[k * 2 + 1] = V[k * 2 + 1] + oy; }
        gl.bindBuffer(gl.ARRAY_BUFFER, this.din); gl.bufferData(gl.ARRAY_BUFFER, hb, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(H.a.aPos); gl.vertexAttribPointer(H.a.aPos, 2, gl.FLOAT, false, 0, 0);
        gl.uniform4f(H.u.uAB, h.x0, h.y0 + oy, h.x1, h.y1 + oy); gl.uniform1f(H.u.uEdad, h.edad); gl.uniform1f(H.u.uOff, h.off); gl.uniform1f(H.u.uSem, h.sem); gl.uniform1f(H.u.uLargo, h.largo || L); gl.uniform1i(H.u.uTipo, h.tipo); gl.uniform1f(H.u.uRefl, refl); if (H.u.uAmbar) gl.uniform1f(H.u.uAmbar, h.ambar ? 1 : 0);
        gl.drawArrays(gl.TRIANGLES, 0, 6); this.llamadas++;
      }
    }
    // 5. personajes, de atrás hacia delante
    gl.useProgram(S.p); gl.bindBuffer(gl.ARRAY_BUFFER, this.unit); gl.enableVertexAttribArray(S.a.aP); gl.vertexAttribPointer(S.a.aP, 2, gl.FLOAT, false, 0, 0); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    this.sprites.sort((q, r) => q.orden - r.orden); const lp = new Float32Array(12), lc = new Float32Array(12); pAct = -1;      /* la primera vuelve a atar su página */
    const SL = this.solL.length ? this.solL.slice().sort((q, r) => q.orden - r.orden) : null; let si = 0;      // los sólidos entre los personajes, por su orden
    const vuelca = (hasta) => { if (!SL || si >= SL.length) return; let j = si; while (j < SL.length && SL[j].orden < hasta) j++; if (j === si) return; const hubo = this.pintaSol(SL, si, j); si = j;
      if (hubo) { gl.useProgram(S.p); gl.bindBuffer(gl.ARRAY_BUFFER, this.unit); gl.enableVertexAttribArray(S.a.aP); gl.vertexAttribPointer(S.a.aP, 2, gl.FLOAT, false, 0, 0); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); } };
    for (const s of this.sprites) { vuelca(s.orden);
      const f = M.frames[s.f]; if (!f) continue; pag(f.p); const sx = s.ex || 1, sy = (s.ey || 1); const w = Math.round(f.w * sx), h = Math.round(f.h * sy);
      const x = Math.round(s.x - (s.esp ? (f.w - f.px) : f.px) * sx), y = Math.round(s.y - f.py * sy);
      gl.uniform4f(S.u.uRect, f.x, f.y, f.w, f.h); gl.uniform1f(S.u.uEsp, s.esp ? 1 : 0); gl.uniform3f(S.u.uAmb, s.amb[0], s.amb[1], s.amb[2]); gl.uniform1f(S.u.uCalor, s.calor || 0);
      lp.fill(0); lc.fill(0); const ls = s.luces || []; for (let i = 0; i < Math.min(4, ls.length); i++) { lp[i * 3] = ls[i][0]; lp[i * 3 + 1] = ls[i][1]; lp[i * 3 + 2] = ls[i][2]; lc[i * 3] = ls[i][3]; lc[i * 3 + 1] = ls[i][4]; lc[i * 3 + 2] = ls[i][5]; }
      gl.uniform3fv(S.u.uLP, lp); gl.uniform3fv(S.u.uLC, lc); const ti = s.tinte || [0, 0, 0, 0]; gl.uniform4f(S.u.uTinte, ti[0], ti[1], ti[2], ti[3]);
      const bo = s.borde || [0, 0, 0, 0], hu = s.hue || [0, 0, 0]; if (S.u.uBorde) gl.uniform4f(S.u.uBorde, bo[0], bo[1], bo[2], bo[3]); if (S.u.uHue) gl.uniform3f(S.u.uHue, hu[0] / 360, hu[1] / 360, hu[2] / 360);      
      if (s.refl) { gl.uniform1i(S.u.uModo, 1); gl.uniform1f(S.u.uAlfa, s.alfa === undefined ? 1 : s.alfa); const hr = Math.round(h * 0.5); gl.uniform4f(S.u.uCaja, x, y + h + hr - 1, w, -hr); gl.drawArrays(gl.TRIANGLES, 0, 6); this.llamadas++; }
      gl.uniform1i(S.u.uModo, 0); gl.uniform1f(S.u.uAlfa, s.alfa === undefined ? 1 : s.alfa); gl.uniform4f(S.u.uCaja, x, y, w, h); gl.drawArrays(gl.TRIANGLES, 0, 6); this.llamadas++;
    }
    vuelca(Infinity);
    // 6. líneas y partículas
    SCR(); gl.useProgram(this.pLin.p); lote(this.pLin, this.lin, this.nLin, 84, [['aPos', 2], ['aAB', 4], ['aCol', 4], ['aW', 4]], gl.TRIANGLES, 6);
    gl.useProgram(this.pPun.p); lote(this.pPun, this.pun, this.nPun, 7, [['aPos', 2], ['aCol', 4], ['aTam', 1]], gl.POINTS, 1);
    gl.disable(gl.BLEND);
    // 7. resplandor y salida
    const pasa = (prog, rt, t, extra) => { a(rt); gl.useProgram(prog.p); tex(prog.u.uTex, t, 0); if (extra) extra(prog); pant(prog); };
    if (this.ahorro) { if (!this.ahorroLimpio) { for (const rt of [this.rtA, this.rtD]) { a(rt); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } this.ahorroLimpio = true; } }      // modo ahorro: sin resplandor
    else { this.ahorroLimpio = false; pasa(this.pClaro, this.rtA, this.rtS.t);
    pasa(this.pBorr, this.rtB, this.rtA.t, (q) => gl.uniform2f(q.u.uDir, 2 / VW, 0)); pasa(this.pBorr, this.rtA, this.rtB.t, (q) => gl.uniform2f(q.u.uDir, 0, 2 / VH));
    pasa(this.pBorr, this.rtC, this.rtA.t, (q) => gl.uniform2f(q.u.uDir, 8 / VW, 0)); pasa(this.pBorr, this.rtD, this.rtC.t, (q) => gl.uniform2f(q.u.uDir, 0, 8 / VH)); }
    pasa(this.pFinal, null, this.rtS.t, (q) => { tex(q.u.uB1, this.rtA.t, 1); tex(q.u.uB2, this.rtD.t, 2); gl.uniform1f(q.u.uDestello, E.destello || 0); gl.uniform1f(q.u.uJefe, E.jefe || 0); gl.uniform3f(q.u.uDano, E.dano || 0, 0.1, 0.12); for (let i = 0; i < 4; i++) { const L = this.lentes[i]; gl.uniform4f(q.u['uL' + i], L ? L[0] : 0, L ? L[1] : 0, L ? L[2] : 0, L ? L[3] : 0); }
      const po = this.post || {}, ho = po.ho || [0, 0, 0, 0], og = po.og || [0, 0, 0, 1, 0, 0, 0], os = po.os || [1, 1, 1, 0]; gl.uniform4f(q.u.uHo, ho[0], ho[1], ho[2], ho[3]); gl.uniform4f(q.u.uOg0, og[0], og[1], og[2], og[3]); gl.uniform4f(q.u.uOg1, og[4], og[5], og[6], 0); gl.uniform4f(q.u.uOs, os[0], os[1], os[2], os[3]); const zo = po.zo || [0, 0, 0]; gl.uniform4f(q.u.uZo, zo[0], zo[1], zo[2], 0); });
  }
}
