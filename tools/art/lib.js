const VS = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0,1);}`;
const HEAD = `#version 300 es
precision highp float;uniform vec2 R;uniform float T;uniform float CY,ZM,YAW;uniform vec3 C[10];uniform float PL;out vec4 o;
float h3(vec3 p){p=fract(p*.3183099+vec3(.11,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float sEl(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/max(b,1e-4);}
float sCap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
float sCone(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-mix(r1,r2,h);}
float sBox(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float sTor(vec3 p,float R1,float r){return length(vec2(length(p.xz)-R1,p.y))-r;}
float sEar(vec3 p,vec3 a,vec3 b,float r1,float r2,float f){vec3 q=p-a,d=b-a;q.z*=f;d.z*=f;return sCone(q,vec3(0),d,r1,r2)/f;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
float ln(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
`;
// Studio lighting shared by every model. gloss: 0 matte .. 1 mirror; metal via mat 8.
const TAIL = `
vec3 nrm(vec3 p){vec2 e=vec2(.0014,-.0014);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
float shd(vec3 p,vec3 l){float r=1.,t=.03;for(int i=0;i<44;i++){float h=map(p+l*t).x;r=min(r,9.*h/t);t+=clamp(h,.02,.16);if(r<.004||t>4.5)break;}r=clamp(r,0.,1.);return r*r*(3.-2.*r);}
float occ(vec3 p,vec3 n){float s=0.,w=1.;for(int i=1;i<6;i++){float h=.05*float(i);s+=(h-map(p+n*h).x)*w;w*=.72;}return clamp(1.-1.7*s,0.,1.);}
vec3 env(vec3 r){vec3 c=mix(vec3(.16,.15,.2),vec3(.62,.74,.95),smoothstep(-.5,.9,r.y));
 float k=smoothstep(.42,.5,r.y)*smoothstep(.95,.85,r.y)*smoothstep(.62,.5,abs(r.x+.35));c+=vec3(3.2,3.,2.7)*k*step(0.,r.z);
 c+=vec3(1.1,1.25,1.6)*smoothstep(.72,.9,r.x)*smoothstep(-.4,.1,r.y);return c;}
float ggx(float nh,float a){a*=a;float d=nh*nh*(a-1.)+1.;return a/(3.14159*d*d);}
void main(){
 vec2 uv=(gl_FragCoord.xy-.5*R)/R.y*2.;vec3 ro=vec3(0,CY+.28,8.4),ta=vec3(0,CY,0);
 vec3 f=normalize(ta-ro),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f);vec3 rd=normalize(f*8.4/ZM+uv.x*r+uv.y*u);
 ro.xz*=rot(YAW);rd.xz*=rot(YAW);
 float t=5.;vec2 h;bool hit=false;for(int i=0;i<190;i++){h=map(ro+rd*t);if(h.x<.0009){hit=true;break;}t+=h.x*.72;if(t>13.)break;}
 if(!hit){o=vec4(0);return;}
 vec3 p=ro+rd*t,n=nrm(p),v=-rd;float gl=.35,fz=0.;vec3 al=alb(p,n,h.y,gl,fz);
 if(fz>0.){vec3 q=p*vec3(42.,30.,42.);n=normalize(n+fz*(vec3(ns(q),ns(q+31.),ns(q+67.))-.5));}
 vec3 l=normalize(vec3(-.55,.85,.8));l.xz*=rot(YAW);vec3 l2=normalize(vec3(.9,.15,.45));l2.xz*=rot(YAW);vec3 l3=normalize(vec3(.55,.5,-.9));l3.xz*=rot(YAW);vec3 l4=normalize(vec3(-.8,.3,-.75));l4.xz*=rot(YAW);
 float a=occ(p,n),s=shd(p+n*.012,l),nd=dot(n,l),nv=max(dot(n,v),0.);
 bool metal=h.y>7.5&&h.y<8.5;
 vec3 key=vec3(1.,.92,.8)*3.7,col;
 float df=max(nd,0.)*s,wr=clamp((nd+.45)/1.45,0.,1.)*mix(.45,1.,s);
 vec3 dif=key*mix(vec3(df),vec3(wr)*vec3(1.,.72,.6),.32)+vec3(.55,.68,1.)*.62*max(dot(n,l2),0.)*a;
 dif+=mix(vec3(.34,.24,.24),vec3(.56,.68,.92),n.y*.5+.5)*a*.8;
 col=al*dif/3.14159*1.85;
 float rim=max(dot(n,l3),0.)*1.6+max(dot(n,l4),0.)*1.1;float fr=pow(1.-nv,3.);
 col+=(al*.6+.25)*vec3(.8,.9,1.15)*rim*(.25+fr)*a*.55;
 vec3 rf=reflect(rd,n),H=normalize(l+v);float ro2=mix(.62,.07,gl);float F=.04+.96*pow(1.-max(dot(H,v),0.),5.);
 vec3 er=rf;er.xz*=rot(-YAW);
 if(metal){vec3 e=env(er);col=al*(e*1.05+.12)*mix(.35,1.,a)+al*key*ggx(max(dot(n,H),0.),.3)*df*.4;col+=al*.12;}
 else{col+=key*ggx(max(dot(n,H),0.),ro2)*F*max(nd,0.)*s*mix(.5,1.2,gl);col+=env(er)*(.035+.6*pow(1.-nv,5.))*gl*gl*1.7*a;col+=al*fr*fz*1.8*a;}
 if(h.y>3.5&&h.y<4.5){vec3 en=n;en.xz*=rot(-YAW);col+=vec3(1.7)*smoothstep(.955,.975,dot(en,normalize(vec3(-.38,.55,.8))));col+=vec3(.55)*smoothstep(.972,.985,dot(en,normalize(vec3(.42,-.42,.8))));}
 col*=1.06;col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14);col=pow(clamp(col,0.,1.),vec3(1./2.2));col=mix(vec3(dot(col,vec3(.3,.59,.11))),col,1.12);
 o=vec4(clamp(col,0.,1.),1);}
`;
const hex = (s) => [1, 3, 5].map((i) => Math.pow(parseInt(s.slice(i, i + 2), 16) / 255, 2.2));
function gpu(w, h) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("webgl2", { preserveDrawingBuffer: true, premultipliedAlpha: true, antialias: false });
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  return { c, g };
}
function program(g, fs) {
  const p = g.createProgram();
  for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, fs]]) {
    const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x);
    if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x));
    g.attachShader(p, x);
  }
  g.bindAttribLocation(p, 0, "a"); g.linkProgram(p); g.useProgram(p); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  return p;
}
async function draw(G, p, uni, tiles = 6) {      // drawn in strips so the GPU never stalls
  const { c, g } = G; g.viewport(0, 0, c.width, c.height); g.useProgram(p);
  for (const [k, v] of Object.entries(uni)) {
    const l = g.getUniformLocation(p, k); if (!l) continue;
    k === "C[0]" ? g.uniform3fv(l, v) : Array.isArray(v) ? g.uniform2fv(l, v) : g.uniform1f(l, v);
  }
  g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.enable(g.SCISSOR_TEST);
  const s = Math.ceil(c.height / tiles);
  for (let y = 0; y < c.height; y += s) { g.scissor(0, y, c.width, s); g.drawArrays(g.TRIANGLES, 0, 3); g.finish(); await new Promise((r) => { const m = new MessageChannel(); m.port1.onmessage = r; m.port2.postMessage(0); }); }
  g.disable(g.SCISSOR_TEST);
}
function shrink(src, w, h) {                     // repeated halving = clean anti-aliasing
  let c = src;
  while (c.width / 2 >= w) { const d = document.createElement("canvas"); d.width = c.width / 2; d.height = c.height / 2; const x = d.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0, d.width, d.height); c = d; }
  if (c.width !== w) { const d = document.createElement("canvas"); d.width = w; d.height = h; const x = d.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0, w, h); c = d; }
  return c;
}
async function save(c, name, q = .9) {
  const b = await new Promise((r) => c.toBlob(r, "image/webp", q));
  const res = await fetch("/save/" + name + ".webp", { method: "POST", body: b });
  return [name, b.size, res.status];
}
