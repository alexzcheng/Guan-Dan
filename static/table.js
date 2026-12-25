"use strict";
/* The table itself: felt, brass and stitched leather, lit by one lamp and drawn
   once per window size on the GPU. Without WebGL the plain CSS table stays. */
const TABLE_FS = `#version 300 es
precision highp float;
uniform vec2 R, C, A, L; uniform float S, W; uniform int M; out vec4 o;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h22(vec2 p){float n=h2(p);return vec2(n,h2(p+n+17.));}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n2(p)*.5+n2(p*2.03+3.)*.25+n2(p*4.1+9.)*.125+n2(p*8.3+1.)*.0625;}
mat2 rt(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float sd(vec2 p){p-=C;
  if(M==1){vec2 q=abs(p)-A+A.y;return length(max(q,0.))+min(max(q.x,q.y),0.)-A.y;}
  if(p.y<0.)return abs(p.x)-A.x;float k=length(p/A),g=length(p/(A*A));return k*(k-1.)/max(g,1e-5);}
float grain(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),q=g+h22(i+g)-f;float d=dot(q,q);if(d<a){b=a;a=d;}else b=min(b,d);}return smoothstep(0.,.28,sqrt(b)-sqrt(a));}
float weave(vec2 x){float s=0.;for(int i=0;i<5;i++){vec2 q=rt(float(i)*1.27+.35)*x;s+=n2(q*vec2(.07,.62)+float(i)*31.);}return s/5.;}
void main(){
  vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),p=px/S;float e=.05,d=sd(p);
  vec2 g=normalize(vec2(sd(p+vec2(e,0))-sd(p-vec2(e,0)),sd(p+vec2(0,e))-sd(p-vec2(0,e)))+1e-6);
  vec3 lp=vec3(L,M==1?46.:66.);vec3 l=lp-vec3(p,0.);float dist=length(l);l/=dist;
  float pool=pow(lp.z/dist,M==1?2.2:3.);vec3 v=normalize(vec3(0.,.42,1.)),h=normalize(l+v),key=vec3(1.,.91,.76)*pool*(M==1?.78:1.);vec3 c;
  if(d<0.){                                              /* felt */
    float a=weave(px/max(1.,S/9.)),a2=weave(px/max(1.,S/9.)+vec2(1.2,1.2));float m=fb(p*.11),f=n2(px*.9);
    vec3 al=vec3(.016,.175,.142)*(1.+(a-.5)*.62+(m-.47)*.34+(f-.5)*.10);
    vec3 n=normalize(vec3((a-a2)*1.5,(a2-a)*1.1+(f-.5)*.12,1.));
    float ln=min(abs(d+W*.95),abs(d+W*1.13)+.03);al=mix(al,vec3(.42,.36,.17),.38*smoothstep(.13,.07,ln)*(.55+.45*a));
    c=al*(key*max(dot(n,l),0.)*2.15+vec3(.10,.15,.19));c+=vec3(.5,.85,.75)*al*pow(max(1.-dot(n,v),0.),2.)*.5;
    c*=mix(.36,1.,smoothstep(0.,W*.95,-d));
  }else if(d<W){                                         /* leather rail between two brass strips */
    float b=W*.085,s=d<b?d/b:d>W-b?(d-W+b)/b:(d-b)/(W-2.*b),t=s*2.-1.;
    if(d<b||d>W-b){vec3 n=normalize(vec3(g*t*1.25,sqrt(max(1.-t*t,0.))+.12));vec3 r=reflect(-v,n);
      float k=.5+.5*r.y,sw=.55+.45*sin(p.x*.16+r.y*3.);c=vec3(.95,.62,.22)*(.10+1.15*smoothstep(.35,.95,k)*sw*(.35+pool)+pow(max(dot(n,h),0.),60.)*3.*pool)*mix(.45,1.,smoothstep(1.,.5,abs(t)));
    }else{
      float bulge=t*.98;vec2 q=p*1.9;float gr=grain(q),gx=grain(q+vec2(.12,0.)),gy=grain(q+vec2(0.,.12));float wr=fb(vec2(p.x*.22,d*1.1)+4.);
      vec3 n=normalize(vec3(g*(bulge+ (wr-.47)*.35),sqrt(max(1.-bulge*bulge,.02)))+vec3(gr-gx,gr-gy,0.)*.33);
      vec3 al=vec3(.115,.034,.020)*(.72+.42*gr)*(.8+.45*wr);
      float along=p.x/1.75+sign(t)*.25,si=abs(abs(t)-.74),hole=smoothstep(.075,.03,si);vec2 st=vec2((abs(fract(along)-.5)-.29)*1.75,(abs(t)-.74)*W*.42);
      float sq=length(vec2(max(st.x,0.),st.y))-.16;n=normalize(n+vec3(g*sign(t)*(abs(t)-.74)*-4.*hole,0.));
      float df=max(dot(n,l),0.);c=al*(key*df*3.7+vec3(.10,.11,.15));
      float sp=max(dot(n,h),0.);c+=vec3(1.,.9,.76)*pool*(pow(sp,22.)*.17+pow(sp,120.)*.30)*(.45+.55*gr);
      c+=vec3(.55,.66,.9)*.055*pow(max(dot(n,normalize(vec3(0.,-.75,.6))),0.),6.);
      c*=1.-.55*hole*step(0.,sq);float tw=.8+.2*sin((p.x+st.y*4.)*14.);c=mix(c,vec3(.62,.44,.26)*tw*(key*(.45+df)*1.25+.10),smoothstep(.05,-.03,sq));
      c*=mix(.30,1.,smoothstep(1.,.72,abs(t)));
    }
  }else{                                                 /* walnut floor in the dark */
    if(M==1){vec2 m=min(p,R/S-p);float a=.5*exp(-max(d-W-.8,0.)*.42)*smoothstep(0.,4.,min(m.x,m.y));o=vec4(0,0,0,a*smoothstep(0.,.1,d-W));return;}
    vec2 q=vec2(p.x+37.*h2(vec2(floor(p.y/5.),3.)),p.y);float pl=h2(vec2(floor(q.x/44.),floor(p.y/5.)));float gn=fb(vec2(q.x*.12,q.y*2.4)+pl*40.);
    c=vec3(.085,.042,.024)*(.55+.6*pl)*(.55+.95*gn);float se=min(abs(fract(p.y/5.)-.5)*-2.+1.,abs(fract(q.x/44.)-.5)*-18.+9.);c*=.45+.55*smoothstep(0.,.07,se);
    c*=1.1*(.25+pool)+.1;c+=vec3(.25,.34,.5)*.02*gn;c*=mix(.12,1.,smoothstep(0.,9.,d-W));
  }
  float aa=1.;vec2 k=(px/R-.5)*vec2(1.05,.9);if(M==0)c*=1.-.75*pow(dot(k,k)*1.75,1.35);
  c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2))+(h2(px)-.5)/200.;
  if(M==1)aa=1.;o=vec4(c,aa);
}`;
let tableGl = null;                                      // one GPU context is shared by every table
function paintTable(canvas, { w, h, u, centre, axes, lamp, rail, oval = 0, emblem }) {
  const dpr = Math.min(2, devicePixelRatio || 1, Math.sqrt(5e6 / Math.max(1, w * h))), W = Math.round(w * dpr), H = Math.round(h * dpr);
  if (!W || !H) return false;
  const key = [W, H, u, oval].join();
  if (canvas.dataset.key === key) return true;
  try {
    if (!tableGl || tableGl.g.isContextLost()) {
      const c = document.createElement("canvas"), g = c.getContext("webgl2", { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
      if (!g) return false;
      const p = g.createProgram();
      for (const [type, src] of [[g.VERTEX_SHADER, "#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}"], [g.FRAGMENT_SHADER, TABLE_FS]]) {
        const s = g.createShader(type);
        g.shaderSource(s, src); g.compileShader(s);
        if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s));
        g.attachShader(p, s);
      }
      g.bindAttribLocation(p, 0, "a"); g.linkProgram(p); g.useProgram(p);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
      g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
      tableGl = { c, g, p };
    }
    const { c, g, p } = tableGl, at = (n) => g.getUniformLocation(p, n);
    c.width = W; c.height = H; g.viewport(0, 0, W, H);
    g.uniform2f(at("R"), W, H); g.uniform2f(at("C"), ...centre); g.uniform2f(at("A"), ...axes); g.uniform2f(at("L"), ...lamp);
    g.uniform1f(at("S"), u * dpr); g.uniform1f(at("W"), rail); g.uniform1i(at("M"), oval);
    g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLES, 0, 3);
    canvas.width = W; canvas.height = H;
    const x = canvas.getContext("2d");
    x.drawImage(c, 0, 0);
    c.width = c.height = 1;                              // give the big buffer back
    if (emblem) {                                        // printed on the cloth, so the lamp still shows through
      const s = u * dpr;
      x.save(); x.translate(emblem[0] * s, emblem[1] * s); x.scale(1, .82); x.textAlign = "center"; x.textBaseline = "middle"; x.globalCompositeOperation = "soft-light"; x.fillStyle = x.strokeStyle = "rgba(255,240,190,.34)";
      x.font = `900 ${emblem[2] * s}px "PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",sans-serif`;
      x.fillText("掼蛋", 0, 0);
      x.lineWidth = s * .35; const r = emblem[2] * s;
      for (const k of [1.42, 1.5]) { x.beginPath(); x.ellipse(0, 0, r * k * 1.12, r * k * .72, 0, 0, 7); x.stroke(); }
      x.restore();
    }
    canvas.dataset.key = key;
    return true;
  } catch (e) { console.warn("table:", e.message); return false; }
}
