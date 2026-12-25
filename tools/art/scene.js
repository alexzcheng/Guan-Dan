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
/* A toy explosion: soft clay puffs that burst out, cool from yellow to plum and
   shrink away. Nothing fades, so it reads as animation and not as film. */
const BLAST = HEAD + `
const int N=30;uniform vec4 P[N];uniform float K[N];
float heatAt;
float map1(vec3 p){float d=1e3;for(int i=0;i<N;i++){if(P[i].w<.012)continue;float a=length(p-P[i].xyz)-P[i].w;d=smin(d,a,.075);}return d;}
float hotAt(vec3 p){float s=0.,w=0.;for(int i=0;i<N;i++){if(P[i].w<.012)continue;float a=exp(-9.*max(length(p-P[i].xyz)-P[i].w,-.1));s+=a*K[i];w+=a;}return s/max(w,1e-5);}
vec3 nr(vec3 p){vec2 e=vec2(.002,-.002);return normalize(e.xyy*map1(p+e.xyy)+e.yyx*map1(p+e.yyx)+e.yxy*map1(p+e.yxy)+e.xxx*map1(p+e.xxx));}
float ocl(vec3 p,vec3 n){float s=0.,w=1.;for(int i=1;i<6;i++){float h=.07*float(i);s+=(h-map1(p+n*h))*w;w*=.72;}return clamp(1.-1.5*s,0.,1.);}
vec3 ramp(float x){vec3 a=vec3(.33,.018,.035),b=vec3(.74,.035,.018),c=vec3(1.,.17,.012),d=vec3(1.,.45,.015),e=vec3(1.,.83,.22);
 vec3 r=mix(a,b,smoothstep(.06,.24,x));r=mix(r,c,smoothstep(.26,.44,x));r=mix(r,d,smoothstep(.50,.66,x));return mix(r,e,smoothstep(.74,.9,x));}
void main(){vec2 uv=(gl_FragCoord.xy-.5*R)/R.y*2.;vec3 ro=vec3(0,0,9.),rd=normalize(vec3(uv,-3.95));
 float t=5.2,h=1.;bool hit=false;for(int i=0;i<120;i++){h=map1(ro+rd*t);if(h<.0015){hit=true;break;}t+=h*.85;if(t>13.)break;}
 if(!hit){o=vec4(0);return;}
 vec3 p=ro+rd*t,n=nr(p),v=-rd,l=normalize(vec3(-.45,.8,.65));float a=ocl(p,n),nv=max(dot(n,v),0.),hot=hotAt(p);
 float lit=dot(n,l)*.5+.5;float x=hot+(lit-.6)*.34-(1.-a)*.30;                       /* light and heat share one colour ramp */
 vec3 c=ramp(x);float glow=smoothstep(.45,1.,hot);
 vec3 smoke=mix(vec3(.34,.21,.24),vec3(.95,.86,.77),smoothstep(.25,.85,lit*mix(.6,1.,a)));c=mix(smoke,c,smoothstep(.02,.16,hot));
 c*=mix(.62,1.,smoothstep(.12,.5,nv))*mix(.8,1.06,lit);
 c+=vec3(1.,.95,.85)*.2*smoothstep(.955,.985,dot(n,normalize(l+v)))*(1.-.4*glow);     /* one round toy highlight */
 c+=ramp(hot+.12)*pow(1.-nv,2.5)*.16*step(.05,hot);c=pow(clamp(c,0.,1.),vec3(1./2.2));o=vec4(c,1);}`;
/* Where every puff is at time T (0..1): position, radius and heat. */
function puffs(T) {
  const P = [], K = [], out = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3.2);
  const pop = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 1.9 * Math.pow(t - 1, 3) + .9 * Math.pow(t - 1, 2));     // overshoots, then settles
  for (let i = 0; i < 30; i++) {
    const core = i < 2, far = i >= 18, r = (k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return x - Math.floor(x); };
    const j = far ? (i - 18) >> 1 : i, tail = far && i % 2;                              // flung puffs come in pairs: a head and its tail
    const q = (k) => { const x = Math.sin(j * 91.7 + k * 173.3) * 43758.5; return x - Math.floor(x); };
    const a = far ? j * 1.047 + q(1) * .55 + .2 : (i - 2) * 2.39996, ring = far ? 1 : Math.sqrt((i - 1) / 16);
    const start = core ? 0 : .01 + (1 - ring) * .05 + (far ? 0 : r(3) * .04), t = (T - start) / (1 - start);
    const reach = core ? 0 : far ? 1.62 + q(4) * .38 : .04 + ring * 1.06 + r(4) * .14, d = reach * out(t * (far ? 1.5 : 2.4) - (tail ? .11 : 0));
    const size = core ? (i ? .7 : .98) : far ? (tail ? .11 : .2 + q(5) * .08) : .38 + r(5) * .2, end = core ? (i ? .97 : .84) : far ? .55 + q(6) * .3 : .8 + r(6) * .2;
    const grow = pop(t / .2), shrink = t > end - .34 ? Math.max(0, 1 - Math.pow((t - end + .34) / .36, 1.7)) : 1;
    const z = core ? (i ? .1 : -.25) : far ? .3 : Math.sqrt(Math.max(0, 1.05 - ring * ring)) * .62 * out(t * 2.4);
    P.push(Math.cos(a) * d * 1.04, Math.sin(a) * d * .96 + (far ? .5 * t - .85 * t * t : .22 * t * t), z, t > 0 ? size * grow * shrink : 0);
    K.push(Math.max(0, (core ? 1.2 : 1.06 - r(7) * .14 - ring * .1) - t * (core ? 1.75 : far ? 1.7 : 1.28 + r(8) * .42)));
  }
  return { P, K };
}
async function blast(out, F = 320, cols = 6, rows = 4, q = .86) {
  const G = gpu(F * 3, F * 3), p = program(G.g, BLAST), A = cv(F * cols, F * rows), x = A.getContext("2d"), n = cols * rows;
  for (let i = 0; i < n; i++) {
    const { P, K } = puffs(.03 + .97 * i / (n - 1)), at = (k) => G.g.getUniformLocation(p, k);
    G.g.useProgram(p); G.g.uniform4fv(at("P[0]"), P); G.g.uniform1fv(at("K[0]"), K);
    await draw(G, p, { R: [F * 3, F * 3] }, 3);
    x.drawImage(shrink(G.c, F, F), (i % cols) * F, Math.floor(i / cols) * F);
  }
  G.g.getExtension("WEBGL_lose_context")?.loseContext();
  A.style.width = "1080px"; A.style.background = "#2c7a68"; document.body.append(A);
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
  r.push(await sheet("props", [["jester", -.16], ["trophy", -.22], ["clock", 0], ["coin", .35, { T: .25 }], ["bomb", -.18]], 256, 5, .86));
  r.push(await hero("hero"));
  r.push(await blast("blast"));
  return r;
}
