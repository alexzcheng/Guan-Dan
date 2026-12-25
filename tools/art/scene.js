const cv = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const PIP = {
  s: "M16 2C18 8 29 13 29 20a6.300 6.300 0 0 1-11 4.200c.3 2.600 1.300 4.300 3 5.800H11c1.700-1.500 2.700-3.200 3-5.800A6.300 6.300 0 0 1 3 20C3 13 14 8 16 2z",
  h: "M16 29.500C6 21.500 2 16 2 10.400a7.300 7.300 0 0 1 14-2.900 7.300 7.300 0 0 1 14 2.900c0 5.600-4 11.100-14 19.100z",
  d: "M16 1.500c3 5.200 6.800 10 11.500 14.500C22.800 20.500 19 25.300 16 30.500 13 25.300 9.200 20.500 4.500 16 9.200 11.500 13 6.700 16 1.500z",
  c: "M16 2a6.500 6.500 0 0 1 5.500 10A6.500 6.500 0 1 1 18 23.500c.3 2.800 1.200 4.900 3 6.500H11c1.800-1.600 2.700-3.700 3-6.500A6.500 6.500 0 1 1 10.500 12 6.500 6.500 0 0 1 16 2z",
};
function card(rank, suit, W) {
  const c = cv(W, W * 1.4), x = c.getContext("2d"), H = W * 1.4, red = suit === "h" || suit === "d";
  x.beginPath(); x.roundRect(0, 0, W, H, W * .1); x.clip();
  let g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#ffffff"); g.addColorStop(.6, "#f6f5f1"); g.addColorStop(1, "#dedcd6"); x.fillStyle = g; x.fillRect(0, 0, W, H);
  g = x.createLinearGradient(0, 0, 0, H); red ? (g.addColorStop(0, "#d8281c"), g.addColorStop(1, "#a81410")) : (g.addColorStop(0, "#2a2c33"), g.addColorStop(1, "#0b0c0f")); x.fillStyle = g;
  x.font = `700 ${W * .46}px "Times New Roman",serif`; x.textBaseline = "top"; x.fillText(rank, W * .08, W * .02);
  const pip = (px, py, s) => { x.save(); x.translate(px, py); x.scale(s / 32, s / 32); x.fill(new Path2D(PIP[suit])); x.restore(); };
  pip(W * .1, W * .47, W * .26); pip(W * .4, H - W * .62, W * .54);
  g = x.createLinearGradient(0, 0, W, H * .7); g.addColorStop(.25, "rgba(255,255,255,0)"); g.addColorStop(.42, "rgba(255,255,255,.55)"); g.addColorStop(.5, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.strokeStyle = "rgba(90,85,75,.5)"; x.lineWidth = W * .008; x.beginPath(); x.roundRect(0, 0, W, H, W * .1); x.stroke();
  return c;
}
async function hero(out) {
  const W = 1800, H = 1160, c = cv(W, H), x = c.getContext("2d");
  const get = (k, s, yaw, o) => model(k, s, null, yaw, 1, { quiet: 1, ...o });
  const body = { cy: -.62, zm: 1.95 };
  const [egg, panda, tiger, coins] = [await get("egg", 900, -.12, body), await get("panda", 800, -.42, body), await get("tiger", 800, .42, body), []];
  for (const [T, y] of [[.5, .5], [-.9, .3], [.2, -.8], [1.1, .2], [-.3, 1.0]]) coins.push(await get("coin", 300, y, { T }));
  const put = (im, cx, cy, w, rot = 0, sh = [0, 14, 30, .38]) => { x.save(); x.translate(cx, cy); x.rotate(rot); x.shadowColor = `rgba(10,16,80,${sh[3]})`; x.shadowOffsetX = sh[0]; x.shadowOffsetY = sh[1]; x.shadowBlur = sh[2]; x.drawImage(im, -w / 2, -w / 2 * im.height / im.width, w, w * im.height / im.width); x.restore(); };
  const fan = [["10", "s"], ["J", "h"], ["Q", "c"], ["K", "d"], ["A", "s"]];
  fan.forEach(([r, s], i) => { const a = (i - 2) * .3; const px = W / 2 + Math.sin(a) * 760, py = 1130 - Math.cos(a) * 760; put(card(r, s, 330), px, py, 330, a, [-6, 8, 26, .45]); });
  put(panda, 400, 690, 900, -.04); put(tiger, 1400, 690, 900, .04);
  put(egg, 900, 760, 960, 0, [0, 6, 44, .5]);
  put(coins[0], 175, 1000, 190, 0); put(coins[2], 1630, 985, 200, 0); put(coins[1], 1290, 1050, 170, 0); put(coins[3], 520, 1070, 160, 0); put(coins[4], 1735, 760, 110, 0); put(coins[1], 70, 800, 100, .4);
  const s = shrink(c, 900, 580); s.style.width = "900px"; document.body.append(s);
  return out ? save(s, out, .86) : null;
}
const BLAST = HEAD.replace("float ln(", `float fb4(vec3 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.07+3.3;a*=.5;}return s;}
float ln(`) + `
uniform float SEED;
float rad;float den(vec3 p,out float core){float r=length(p*vec3(.9,1.06,.9));
  vec3 q=p/(.55+rad*.62);float w=fbm(q*1.7+vec3(SEED,-T*.7,SEED*.3));float b=1.-abs(2.*fb4(q*3.3+vec3(2.,-T*1.6,5.)+w*1.2)-1.);
  float d=rad-r+(w-.5)*1.5*rad*.75+(b-.62)*.62*rad*.7;core=d/max(rad,.05);return d;}
vec3 heat(float x){x=clamp(x,0.,1.5);return vec3(1.,.16,.015)*smoothstep(.12,.5,x)*1.1+vec3(1.,.42,.05)*smoothstep(.38,.8,x)*2.+vec3(1.,.8,.38)*smoothstep(.72,1.25,x)*4.5;}
void main(){vec2 uv=(gl_FragCoord.xy-.5*R)/R.y*2.;vec3 ro=vec3(0,0,5.),rd=normalize(vec3(uv*vec2(1.,1.),-2.35));
 rad=1.5*(1.-exp(-5.2*(T+.035)))*(1.-.04*T);float cool=exp(-2.15*T);float fade=1.-smoothstep(.52,1.,T);
 vec3 col=vec3(0);float tr=1.;float jit=h3(vec3(gl_FragCoord.xy,T*91.));float st=.055;float t=2.7+jit*st;
 for(int i=0;i<84;i++){vec3 p=ro+rd*t;p.y-=.22*T;float core;float d=den(p,core);
  if(d>0.){float dn=smoothstep(0.,.28,d);dn*=mix(1.,smoothstep(.0,.5,fb4(p*2.3+T)-.18+fade*.6),smoothstep(.45,.9,T));
   float v=fb4(p*(3.1-.5*T)+vec3(SEED,-T*2.2,1.));float vein=1.-smoothstep(.0,.3,abs(v-.47)*2.);
   float hot=(1.12*exp(-2.5*T)+.2)*(.2+.72*vein+.7*clamp(core,0.,1.));hot*=mix(1.,smoothstep(.75,-.55,p.y/max(rad,.1)-.1),smoothstep(.12,.5,T)*.75);
   vec3 em=heat(hot)*mix(1.,.0,smoothstep(.5,.85,T));float c2;float sh=clamp(den(p+vec3(-.18,.34,.2),c2)*2.6,0.,1.);
   vec3 sm=mix(vec3(.085,.066,.058),vec3(.008,.006,.006),sh);sm+=vec3(1.,.3,.05)*.16*exp(-3.*T)*clamp(core*2.,0.,1.);
   float a=1.-exp(-dn*st*13.*mix(1.,.55,T));col+=tr*a*(sm+em*.62);tr*=1.-a;if(tr<.01)break;}
  t+=st;if(t>7.4)break;}
 float a=(1.-tr)*fade;vec3 c=col/max(1.-tr,1e-3);c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.1));o=vec4(c*a,a);}`;
async function blast(out, F = 384, cols = 6, rows = 4, q = .8) {
  const G = gpu(F * 2, F * 2), p = program(G.g, BLAST), A = cv(F * cols, F * rows), x = A.getContext("2d"), n = cols * rows;
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const sparks = [...Array(110)].map(() => { const a = rnd() * 6.283, v = .55 + rnd() * 1.1; return { vx: Math.cos(a) * v, vy: Math.sin(a) * v - .25, life: .3 + rnd() * .6, w: .5 + rnd() * 1.6 }; });
  for (let i = 0; i < n; i++) {
    const T = .012 + .988 * Math.pow(i / (n - 1), 1.35);
    await draw(G, p, { R: [F * 2, F * 2], T, SEED: 4.7 }, 4);
    const f = shrink(G.c, F, F), ox = (i % cols) * F, oy = Math.floor(i / cols) * F;
    x.save(); x.beginPath(); x.rect(ox, oy, F, F); x.clip(); x.lineCap = "round";
    for (const k of sparks) {
      const at = (t) => { const e = (1 - Math.exp(-3.2 * t)) / 1.55; return [ox + F / 2 + k.vx * e * F * .62, oy + F / 2 + (k.vy * e + .32 * t * t) * F * .62]; };
      const l = 1 - T / k.life; if (l <= 0 || i === 0) continue;
      const [a, b] = at(T), [c, d] = at(Math.max(0, T - .035 - .03 * l));
      const g = x.createLinearGradient(c, d, a, b); g.addColorStop(0, "rgba(255,120,20,0)"); g.addColorStop(1, `rgba(255,${170 + 80 * l | 0},${70 + 140 * l | 0},${Math.min(1, l * 1.6)})`);
      x.strokeStyle = g; x.lineWidth = k.w * F / 260 * (.5 + l * .7); x.beginPath(); x.moveTo(c, d); x.lineTo(a, b); x.stroke();
    }
    x.drawImage(f, ox, oy);
    x.restore();
  }
  A.style.width = "1080px"; A.style.background = "#1c6154"; document.body.append(A);
  return out ? save(A, out, q) : null;
}
async function sheet(out, list, F, cols, q) {
  const A = cv(F * cols, F * Math.ceil(list.length / cols)), x = A.getContext("2d");
  for (const [i, [k, yaw, o]] of list.entries()) x.drawImage(await model(k, F, null, yaw ?? -.2, 1, { quiet: 1, ...o }), (i % cols) * F, Math.floor(i / cols) * F);
  A.style.width = "860px"; document.body.append(A);
  return save(A, out, q);
}
const FACES = ["egg", "panda", "fox", "tiger", "rabbit", "monkey", "dragon", "cat", "dog", "frog", "lion", "pig"];
async function all() {
  const r = [];
  r.push(await sheet("faces", FACES.map((k) => [k]), 256, 4, .84));
  r.push(await sheet("props", [["jester", -.16], ["trophy", -.22], ["clock", 0], ["coin", .35, { T: .25 }]], 256, 4, .86));
  r.push(await hero("hero"));
  r.push(await blast("blast", 320, 6, 4, .74));
  return r;
}
