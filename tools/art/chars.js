// Materials: 0 main 1 dark 2 inner 3 light 4 eye 5 nose 6 shell 7 scarf 8 gold 9 white
const EYES = (x, y, z, r = "vec3(.135,.17,.085)") => `d=U(d,vec2(sEl(q-vec3(${x},${y},${z}),${r}),4.));`;
const NOSE = (y, z, r = "vec3(.1,.07,.07)") => `d=U(d,vec2(sEl(p-vec3(0,${y},${z}),${r}),5.));`;
const MUZ = (r = "vec3(.4,.27,.26)", y = "-.3", z = ".7") => `d=U(d,vec2(smin(sEl(q-vec3(.15,${y},${z}),${r}*vec3(.72,1,1)),sEl(p-vec3(0,${y}-.06,${z}-.02),${r}),.1),3.));`;
const HEADS = (r = "vec3(1.03,.9,.86)") => `float hd=smin(sEl(p,${r}),sEl(q-vec3(.5,-.3,.12),vec3(.52,.44,.62)),.35);d=U(d,vec2(hd,0.));`;
const BODY = (m = 0) => `{float b=smin(sEl(p-vec3(0,-1.62,-.08),vec3(.92,.86,.68)),sCap(q,vec3(.78,-1.28,.05),vec3(.98,-2.1,.32),.23),.16);d=U(d,vec2(b,${m}.));}`;
const SCARF = `{vec3 s=p-vec3(0,-.93,.02);s.y+=.05*sin(atan(p.x,p.z)*5.);float a=length(vec2(length(s.xz*vec2(1.,1.12))-.66,s.y*.92))-.165;a=smin(a,sCone((p-vec3(.34,-1.05,.68))*vec3(1,1,1.5),vec3(0),vec3(.13,-.62,.1),.13,.17)/1.5,.08);a=smin(a,sEl(p-vec3(.32,-.98,.72),vec3(.15,.14,.11)),.04);d=U(d,vec2(a,7.));}`;
const ROUND = (x, y, r, m) => `d=U(d,vec2(sEl(q-vec3(${x},${y},-.08),vec3(${r},${r},.19)),${m}.));d=U(d,vec2(sEl(q-vec3(${x}-.02,${y}-.03,.05),vec3(${r}*.62,${r}*.62,.12)),2.));`;
const POINT = `d.x=smin(d.x,sEar(q,vec3(.6,.55,-.06),vec3(.86,1.22,-.04),.33,.05,1.7),.09);d=U(d,vec2(sEar(q,vec3(.62,.62,.1),vec3(.83,1.08,.08),.19,.03,1.7),2.));`;
const SMILE = (y) => `{float m=abs(length(p.xy-vec2(sign(p.x)*.085,${y}))-.085);if(p.y<${y}+.005&&p.z>0.)c=mix(c,vec3(.12,.04,.03),smoothstep(.02,.008,m));}`;
const CHEEK = (x = ".68", y = "-.22", k = ".6") => `if(p.z>0.)c=mix(c,vec3(1.,.24,.2),${k}*smoothstep(.2,.02,length((q.xy-vec2(${x},${y}))/vec2(1.25,.9))));`;
const CH = {
  egg: { cy: -0.14, zm: 1.42, col: ["#ffa90a", "#e08a10", "#ff8a2a", "#ffe27a", "#1a1210", "#ff7a10", "#fff3dd", "#d8231c", "#f2b430", "#ffffff"], fz: .0,
    map: `${HEADS("vec3(1.,.93,.88)")}${BODY()}${EYES(".36", ".0", ".76", "vec3(.15,.19,.09)")}
     d=U(d,vec2(smin(sEl(p-vec3(0,-.2,.9),vec3(.2,.085,.2)),sEl(p-vec3(0,-.29,.86),vec3(.14,.07,.14)),.02),5.));
     {float an=atan(p.x,p.z+.0001);float zz=abs(fract(an*1.4324+.25)*2.-1.);float s=abs(sEl(p-vec3(0,.05,-.02),vec3(1.12,1.05,1.01)))-.028;s=smax(s,(.26+.2*zz)-p.y,.03);d=U(d,vec2(s*.8,6.));
      float z2=abs(fract(an*1.4324)*2.-1.);float b=abs(sEl(p-vec3(0,-1.72,-.02),vec3(1.2,1.12,1.)))-.03;b=smax(b,p.y-(-1.42+.2*z2),.03);d=U(d,vec2(b*.8,6.));}${SCARF}`, alb: CHEEK(".66", "-.24", ".5") },
  panda: { cy: -0.06, zm: 1.42, col: ["#fbf8f3", "#1d1c22", "#33313a", "#ffffff", "#0c0a0a", "#141114", "#fff", "#d8231c", "#f2b430", "#fff"], fz: .5,
    map: `${HEADS()}${BODY(1)}{vec3 e=q-vec3(.39,.0,.69);e.xy*=rot(.5);d=U(d,vec2(sEl(e,vec3(.225,.3,.155)),1.));}${EYES(".36", ".03", ".81", "vec3(.115,.14,.075)")}${ROUND(".76", ".74", ".33", 1)}${MUZ("vec3(.33,.22,.22)", "-.32", ".72")}${NOSE("-.2", ".95")}${SCARF}`, alb: SMILE("-.37") + CHEEK(".72", "-.3", ".35") },
  fox: { cy: 0.06, zm: 1.5, col: ["#f0661a", "#2a1710", "#3a1d12", "#fff6ea", "#140d0a", "#1a100d", "#fff", "#2466c8", "#f2b430", "#fff"], fz: .5,
    map: `${HEADS("vec3(1.02,.86,.84)")}${BODY()}${POINT}d.x=smin(d.x,sEl(p-vec3(0,-.28,.84),vec3(.27,.2,.38)),.14);${EYES(".38", ".06", ".73")}${NOSE("-.17", "1.19", "vec3(.1,.075,.07)")}${SCARF}`,
    alb: `if(m<.5){float lim=-.33+.42*smoothstep(.08,.6,q.x);if(p.z>0.&&p.y>-.95)c=mix(c,C[3],smoothstep(.02,-.02,p.y-lim));if(p.y<-1.&&p.z>.3)c=mix(c,C[3],smoothstep(.45,.38,q.x));if(p.y>.98)c=mix(c,C[1],smoothstep(.98,1.03,p.y));}${CHEEK(".66", "-.1", ".35")}` },
  tiger: { cy: -0.06, zm: 1.42, col: ["#fb7d0c", "#231009", "#ffd9a0", "#fff8ec", "#140d0a", "#d2503c", "#fff", "#1f8f5a", "#f2b430", "#fff"], fz: .5,
    map: `${HEADS()}${BODY()}${ROUND(".74", ".72", ".31", 0)}${EYES(".38", ".05", ".745")}${MUZ()}${NOSE("-.17", ".95")}${SCARF}`,
    alb: `${SMILE("-.36")}if(m<.5&&p.z>-.2){float s=1.;s=min(s,ln(p.xy,vec2(-.2,.46),vec2(.2,.46)));s=min(s,ln(p.xy,vec2(-.16,.6),vec2(.16,.6)));s=min(s,ln(p.xy,vec2(-.2,.74),vec2(.2,.74)));s=min(s,ln(p.xy,vec2(0,.46),vec2(0,.74)));
      for(int i=0;i<3;i++){float y=.12-.2*float(i);s=min(s,ln(q.xy,vec2(.8,y),vec2(1.15,y+.07))+.02*smoothstep(1.,.8,q.x));}s=min(s,ln(q.xy,vec2(.5,.62),vec2(.62,.9)));if(p.y<-1.05)s=min(s,abs(fract(p.y*3.6)-.5)*.27+.4*smoothstep(.75,.5,q.x));c=mix(c,C[1],smoothstep(.052,.036,s));if(p.y<-1.05)c=mix(c,C[3],smoothstep(.5,.42,q.x)*step(.2,p.z));}${CHEEK(".7", "-.3", ".4")}` },
  rabbit: { cy: 0.36, zm: 1.72, col: ["#fdf7f4", "#f4b8c6", "#ff9db4", "#ffffff", "#2a1014", "#f0607e", "#fff", "#e8487a", "#f2b430", "#fff"], fz: .5,
    map: `${HEADS("vec3(1.,.88,.85)")}${BODY()}{float e=sEar(q,vec3(.36,.72,-.08),vec3(.55,1.78,-.12),.2,.17,1.5);d.x=smin(d.x,e,.08);d=U(d,vec2(sEar(q,vec3(.38,.9,.04),vec3(.545,1.7,0.),.1,.09,1.6),2.));}${EYES(".38", ".02", ".745", "vec3(.135,.18,.085)")}${MUZ("vec3(.3,.2,.2)", "-.28", ".73")}${NOSE("-.17", ".94", "vec3(.08,.055,.05)")}d=U(d,vec2(sBox(p-vec3(sign(p.x)*.05,-.52,.86),vec3(.045,.085,.03),.02),9.));${SCARF}`, alb: SMILE("-.34") + CHEEK(".68", "-.24", ".65") },
  monkey: { cy: -0.06, zm: 1.46, col: ["#6e3a1e", "#3a1c0e", "#f3bd8c", "#f6c89a", "#140d0a", "#2a140c", "#fff", "#f08a10", "#f2b430", "#fff"], fz: .5,
    map: `${HEADS("vec3(.98,.9,.86)")}${BODY()}d=U(d,vec2(sEl(q-vec3(1.06,.02,-.1),vec3(.33,.36,.15)),0.));d=U(d,vec2(sEl(q-vec3(1.06,.0,.0),vec3(.22,.25,.1)),2.));d.x=smin(d.x,sEl(p-vec3(0,-.36,.66),vec3(.5,.33,.32)),.16);d.x=smin(d.x,sCone(p,vec3(0,.84,.1),vec3(.1,1.16,.12),.13,.03),.08);d.x=smin(d.x,sCone(p,vec3(-.1,.84,.1),vec3(-.16,1.06,.16),.1,.03),.08);${EYES(".34", ".06", ".755")}${NOSE("-.2", ".95", "vec3(.09,.05,.05)")}${SCARF}`,
    alb: `if(m<.5&&p.z>0.&&p.y>-.9){float k=min(length(q.xy-vec2(.36,.1))-.37,length((p.xy-vec2(0,-.36))/vec2(1.5,1.))-.4);c=mix(c,C[3],smoothstep(.03,-.03,k));}if(m<.5&&p.y<-1.05&&p.z>.2)c=mix(c,C[3],smoothstep(.45,.38,q.x));{float s=abs(length(p.xy-vec2(0,-.24))-.26);if(p.y<-.36&&p.z>.3&&p.y>-.7)c=mix(c,vec3(.12,.04,.03),smoothstep(.022,.01,s)*smoothstep(-.38,-.42,p.y));}${CHEEK(".62", "-.2", ".4")}` },
  dragon: { cy: 0.06, zm: 1.56, col: ["#1fa36c", "#0f6b47", "#8fe0b0", "#d9f7dc", "#140d0a", "#0f6b47", "#fff", "#d8231c", "#e39a22", "#f59a10"], fz: .0,
    map: `${HEADS("vec3(1.,.86,.84)")}${BODY()}d=U(d,vec2(smin(sEl(p-vec3(0,-.34,.74),vec3(.52,.29,.38)),sEl(q-vec3(.17,-.18,.98),vec3(.13,.1,.11)),.12),3.));
     d=U(d,vec2(min(sCone(q,vec3(.42,.68,-.08),vec3(.66,1.32,-.2),.14,.05),sCone(q,vec3(.55,1.,-.14),vec3(.86,1.16,-.12),.075,.03)),8.));
     for(int i=0;i<3;i++){float k=float(i);d=U(d,vec2(sEar(p,vec3(0,.78+.04*k,.42-.34*k),vec3(0,1.12+.05*k,.32-.42*k),.14,.02,1.),9.));}
     d=U(d,vec2(sEar(q,vec3(.92,.12,-.08),vec3(1.42,.42,-.16),.2,.03,1.9),1.));d=U(d,vec2(sEar(q,vec3(.92,-.1,-.08),vec3(1.36,-.02,-.14),.15,.03,1.9),1.));
     d=U(d,vec2(min(sCap(q,vec3(.42,-.26,.9),vec3(.86,-.12,.92),.026),sCap(q,vec3(.86,-.12,.92),vec3(1.06,.12,.8),.022)),8.));${EYES(".38", ".1", ".72")}${SCARF}`,
    alb: `if(m>2.5&&m<3.5){c=mix(c,vec3(.03,.12,.07),smoothstep(.05,.03,length((q.xy-vec2(.16,-.15))/vec2(1.2,.8)))*step(.9,p.z));float s=abs(length(p.xy-vec2(0,.02))-.46);c=mix(c,vec3(.05,.2,.12),smoothstep(.02,.008,s)*step(p.y,-.33));}if(m<.5&&p.y<-1.05&&p.z>.2){c=mix(c,C[3],smoothstep(.45,.4,q.x));c*=1.-.25*smoothstep(.4,.5,abs(fract(p.y*5.)-.5))*step(q.x,.42);}if(m<.5&&p.y>-.9){vec2 g=vec2(atan(p.x,p.z)*7.,p.y*9.);g.x+=.5*mod(floor(g.y),2.);c*=1.-.1*smoothstep(.3,.5,length(fract(g)-vec2(.5,.75)));}${CHEEK(".68", "-.14", ".35")}` },
  cat: { cy: 0.04, zm: 1.5, col: ["#66728c", "#39424f", "#ffb0bd", "#fdfaf6", "#140d0a", "#f0788c", "#fff", "#f08a10", "#f2b430", "#fff"], fz: .5,
    map: `${HEADS()}${BODY()}${POINT}${EYES(".39", ".03", ".745", "vec3(.165,.18,.09)")}${MUZ("vec3(.33,.22,.23)", "-.3", ".72")}${NOSE("-.19", ".95", "vec3(.075,.05,.05)")}for(int i=0;i<3;i++){float k=float(i)-1.;d=U(d,vec2(sCap(q,vec3(.34,-.29+.04*k,.86),vec3(1.02,-.27+.15*k,.86),.011),9.));}${SCARF}`,
    alb: `${SMILE("-.35")}if(m<.5&&p.z>-.2){float s=min(ln(p.xy,vec2(0,.5),vec2(0,.82)),ln(q.xy,vec2(.16,.54),vec2(.2,.8)));for(int i=0;i<2;i++){float y=.0-.2*float(i);s=min(s,ln(q.xy,vec2(.84,y),vec2(1.15,y+.05)));}c=mix(c,C[1],smoothstep(.05,.034,s));if(p.y<-1.05)c=mix(c,C[3],smoothstep(.45,.38,q.x)*step(.2,p.z));}if(m>3.5&&m<4.5){float e=length((q.xy-vec2(.385,.03))/vec2(1.,1.12));c=mix(vec3(.32,.75,.12),vec3(.02),smoothstep(.12,.155,e));c=mix(vec3(.01),c,smoothstep(.03,.05,length((q.xy-vec2(.38,.03))/vec2(.62,1.9))));}${CHEEK(".7", "-.24", ".35")}` },
  dog: { cy: -0.12, zm: 1.42, col: ["#d98a3c", "#7a4220", "#f7c9a0", "#fffaf2", "#140d0a", "#1a100d", "#fff", "#2f86d8", "#f2b430", "#ff6f80"], fz: .5,
    map: `${HEADS()}${BODY()}{vec3 e=q-vec3(1.02,-.06,.0);e.xy*=rot(-.22);d=U(d,vec2(smin(sEl(e,vec3(.25,.62,.23)),sEl(q-vec3(.84,.5,-.02),vec3(.24,.18,.2)),.2),1.));}${EYES(".36", ".07", ".75")}${MUZ("vec3(.44,.3,.32)", "-.3", ".72")}${NOSE("-.14", "1.", "vec3(.135,.095,.085)")}d=U(d,vec2(sEl(p-vec3(0,-.6,.84),vec3(.115,.15,.06)),9.));${SCARF}`,
    alb: `${SMILE("-.36")}if(m<.5&&p.z>0.){float k=q.x-(.09+.16*smoothstep(.5,-.1,p.y));if(p.y>-.9)c=mix(c,C[3],smoothstep(.03,-.03,k));else c=mix(c,C[3],smoothstep(.45,.38,q.x));}${CHEEK(".7", "-.22", ".4")}` },
  frog: { cy: -0.08, zm: 1.42, col: ["#5bbf2c", "#2f7d18", "#c9ee8a", "#eaf8c0", "#100c08", "#2f7d18", "#fff", "#ee7f1a", "#f2b430", "#fdfbf2"], fz: .0,
    map: `float hd=smin(sEl(p,vec3(1.12,.78,.86)),sEl(q-vec3(.54,.62,.22),vec3(.38,.38,.36)),.16);d=U(d,vec2(hd,0.));${BODY()}d=U(d,vec2(sEl(q-vec3(.55,.67,.36),vec3(.285,.285,.27)),9.));d=U(d,vec2(sEl(q-vec3(.52,.67,.595),vec3(.155,.175,.07)),4.));${SCARF}`,
    alb: `if(m<.5){float s=abs(length(p.xy-vec2(0,.5))-.86);if(p.z>0.&&p.y<-.1&&p.y>-.7)c=mix(c,vec3(.05,.16,.02),smoothstep(.026,.012,s)*smoothstep(.74,.68,q.x));float k=length(p.xy-vec2(0,.5))-.88;if(p.z>0.&&p.y<-.05&&p.y>-.9)c=mix(c,C[3],.75*smoothstep(0.,.08,k));c=mix(c,vec3(.05,.2,.02),smoothstep(.04,.025,length(q.xy-vec2(.1,.08)))*step(0.,p.z));if(p.y<-1.05&&p.z>.2)c=mix(c,C[3],smoothstep(.5,.42,q.x));c=mix(c,C[1],.55*smoothstep(.09,.07,length(p.xy-vec2(-.1,.42)))+.55*smoothstep(.06,.04,length(p.xy-vec2(.12,.52))));}${CHEEK(".76", "-.1", ".5")}` },
  lion: { cy: -0.02, zm: 1.52, col: ["#f59a1e", "#93360a", "#ffdca0", "#fff6e2", "#140d0a", "#4a1c10", "#fff", "#7a3fd0", "#f2b430", "#fff"], fz: .5,
    map: `${HEADS("vec3(.98,.88,.86)")}${BODY()}{float an=atan(p.x,p.y+.02);float w=.075*abs(sin(an*7.))+.03*sin(an*23.+p.z*6.);float mn=sEl(p-vec3(0,.0,-.26),vec3(1.38,1.3,.62))-w;d=U(d,vec2(mn*.75,1.));}${ROUND(".84", ".86", ".25", 0)}${EYES(".37", ".04", ".75")}${MUZ()}${NOSE("-.17", ".95", "vec3(.12,.08,.07)")}`,
    alb: `${SMILE("-.36")}if(m>.5&&m<1.5){float an=atan(p.x,p.y);c=mix(c,vec3(.8,.3,.05),.45*smoothstep(.2,.9,abs(sin(an*21.+3.*ns(p*5.)))));}if(m<.5&&p.y<-1.05&&p.z>.2)c=mix(c,C[3],smoothstep(.45,.38,q.x));${CHEEK(".68", "-.24", ".45")}` },
  pig: { cy: -0.04, zm: 1.44, col: ["#ff9fb0", "#e8637c", "#ff8199", "#ff8ea3", "#140d0a", "#ff7f98", "#fff", "#2f9fd8", "#f2b430", "#fff"], fz: .0,
    map: `${HEADS("vec3(1.05,.9,.88)")}${BODY()}{float e=sEar(q,vec3(.6,.62,.06),vec3(.94,1.04,.34),.3,.06,1.5);d.x=smin(d.x,e,.06);d=U(d,vec2(sEar(q,vec3(.64,.64,.2),vec3(.9,.94,.42),.17,.04,1.5),2.));}
     {vec3 s=p-vec3(0,-.2,.92);float c=max(length(s.xy/vec2(1.18,1.))-.25,abs(s.z)-.15);c=length(max(vec2(length(s.xy/vec2(1.18,1.))-.19,abs(s.z)-.09),0.))-.07;c=smax(c,-sEl(vec3(abs(s.x)-.1,s.y,s.z-.17),vec3(.052,.082,.09)),.02);d=U(d,vec2(c*.85,2.));}${EYES(".4", ".1", ".755")}${SCARF}`,
    alb: `{float s=abs(length(p.xy-vec2(0,-.38))-.2);if(p.y<-.47&&p.y>-.7&&p.z>.4)c=mix(c,vec3(.4,.05,.08),smoothstep(.022,.01,s));}${CHEEK(".74", "-.2", ".6")}` },
  jester: { cy: 0.38, zm: 1.95, col: ["#ffd9bd", "#d01f1a", "#1f62d0", "#ffffff", "#140d0a", "#e0241c", "#fff", "#1f62d0", "#e39a22", "#ffffff"], fz: .0,
    map: `${HEADS("vec3(.86,.9,.82)")}${NOSE("-.16", ".88", "vec3(.17,.16,.16)")}${EYES(".33", ".04", ".72", "vec3(.11,.15,.07)")}
     {float h=smax(sEl(p-vec3(0,.12,-.04),vec3(1.,1.02,.96)),.3-p.y,.06);float sd=p.x>0.?1.:2.;d=U(d,vec2(h,sd));
      vec3 a=vec3(.55,.75,0),b=vec3(1.25,1.2,.05),e=vec3(1.62,.62,.15);float t=smin(sCone(q,a,b,.42,.24),sCone(q,b,e,.24,.09),.22);d=U(d,vec2(t,p.x>0.?1.:2.));d=U(d,vec2(length(q-e-vec3(.04,-.14,0))-.15,8.));
      float t2=smin(sCone(p,vec3(0,.85,0),vec3(.05,1.55,.05),.45,.2),sCone(p,vec3(.05,1.55,.05),vec3(.32,1.95,.2),.2,.08),.2);d=U(d,vec2(t2,9.));d=U(d,vec2(length(p-vec3(.38,2.05,.24))-.15,8.));
      float bd=length(vec2(length(p.xz*vec2(1.,1.04))-.95,(p.y-.34)*.8))-.1;d=U(d,vec2(bd,8.));}
     {float an=atan(p.x,p.z);vec3 s=p-vec3(0,-1.02,0);float w=abs(fract(an*1.2732)-.5);float r=length(s.xz);float c=max(abs(s.y+.35*(r-.5)-.08)-.05,r-(1.02+.34*(1.-2.*w)));d=U(d,vec2(c*.6,mod(floor(an*1.2732),2.)>.5?1.:2.));}
     d=U(d,vec2(sEl(p-vec3(0,-1.9,-.05),vec3(.95,.85,.65)),p.x>0.?2.:1.));`,
    alb: `if(m<.5&&p.z>0.){c=mix(c,vec3(1.,.22,.2),.7*smoothstep(.19,.1,length(q.xy-vec2(.52,-.24))));float s=abs(length(p.xy-vec2(0,-.02))-.5);c=mix(c,vec3(.75,.04,.03),smoothstep(.05,.03,s)*smoothstep(-.28,-.34,p.y));float e=ln(q.xy,vec2(.33,.32),vec2(.33,-.1));c=mix(c,vec3(.1,.25,.75),.0*e);}if(m>8.5)c=mix(vec3(.95),vec3(.95,.62,.08),step(.5,fract(p.y*3.2+p.x*1.5)));` },
  trophy: { cy: -0.17, zm: 1.55, col: ["#fff", "#5a2414", "#fff", "#fff", "#fff", "#d01f1a", "#fff", "#fff", "#e6a236", "#fff"], fz: 0,
    map: `{float r=length(p.xz);float prof=mix(.36,.92,smoothstep(-.35,.95,p.y));prof*=smoothstep(-.52,-.28,p.y);float cup=abs(r-prof)-.045;cup=smax(cup,abs(p.y-.28)-.78,.05);float sol=smax(r-prof+.02,abs(p.y+.12)-.42,.05);float g=min(cup*.75,sol*.75);
      g=min(g,length(vec2(r-.92,p.y-1.05))-.07);g=min(g,sCone(p,vec3(0,-.5,0),vec3(0,-.95,0),.1,.17));g=min(g,sEl(p-vec3(0,-.62,0),vec3(.21,.1,.21)));g=min(g,smax(r-(.5-.22*smoothstep(-1.12,-.92,p.y)),abs(p.y+1.02)-.1,.04));
      vec3 h=q-vec3(1.02,.5,0);float hd=length(vec2(length(h.xy/vec2(1.,1.15))-.36,h.z))-.065;hd=max(hd,-(q.x-.78));g=min(g,hd);d=U(d,vec2(g,8.));
      {vec3 s=p-vec3(0,.38,.76);s.yz*=rot(-.22);vec2 t=vec2(abs(s.x),s.y);const vec2 k1=vec2(.809017,-.587785),k2=vec2(-.809017,-.587785);t-=2.*max(dot(k1,t),0.)*k1;t-=2.*max(dot(k2,t),0.)*k2;t.x=abs(t.x);t.y-=.3;vec2 ba=.42*vec2(.587785,.809017)-vec2(0,1);float hh=clamp(dot(t,ba)/dot(ba,ba),0.,.3);float sd=length(t-ba*hh)*sign(t.y*ba.x-t.x*ba.y);d=U(d,vec2(smax(sd,abs(s.z)-.08,.05)*.7,5.));}
      d=U(d,vec2(sBox(p-vec3(0,-1.33,0),vec3(.62,.22,.62),.06),1.));d=U(d,vec2(sBox(p-vec3(0,-1.33,.6),vec3(.34,.1,.05),.02),8.));}`, alb: "" },
  bomb: { cy: .2, zm: 1.55, col: ["#2b3350", "#2b3350", "#fff", "#fff", "#0d0a10", "#ff5a4a", "#fff", "#c9a068", "#e39a22", "#ffffff"], fz: 0,
    map: `d=U(d,vec2(length(p)-1.,0.));{vec3 c=p-vec3(0,1.,0);float r=length(c.xz);d=U(d,vec2(smax(r-.34,abs(c.y)-.14,.05),8.));
      float k=smin(sCap(p,vec3(0,1.1,0),vec3(.1,1.36,.04),.075),sCap(p,vec3(.1,1.36,.04),vec3(.4,1.52,.1),.07),.08);d=U(d,vec2(k,7.));}
     d=U(d,vec2(sEl(q-vec3(.34,.1,.87),vec3(.225,.27,.12)),9.));d=U(d,vec2(sEl(q-vec3(.29,.05,.975),vec3(.115,.145,.05)),4.));
     {vec3 e=q-vec3(.36,.44,.88);e.xy*=rot(-.42);d=U(d,vec2(sBox(e,vec3(.24,.062,.07),.055),4.));}`,
    alb: `if(m<.5&&p.z>0.){float s=abs(length((p.xy-vec2(0,-.62))/vec2(1.25,1.))-.2);c=mix(c,vec3(.95,.35,.3),smoothstep(.045,.025,s)*step(-.64,p.y)*step(p.y,-.3));c=mix(c,vec3(.9,.2,.2),.5*smoothstep(.17,.05,length(q.xy-vec2(.64,-.18))));}` },
  coin: { cy: 0, zm: 1.16, col: ["#fff", "#fff", "#fff", "#fff", "#fff", "#fff", "#fff", "#fff", "#e6a236", "#fff"], fz: 0,
    map: `p.yz*=rot(T);{float r=length(p.xy);float e=length(vec2(r-.93,abs(p.z)-.1))-.085;float g=min(smax(r-.95,abs(p.z)-.1,.03),e);
      vec2 t=vec2(abs(p.x),p.y);const vec2 k1=vec2(.809017,-.587785),k2=vec2(-.809017,-.587785);t-=2.*max(dot(k1,t),0.)*k1;t-=2.*max(dot(k2,t),0.)*k2;t.x=abs(t.x);t.y-=.62;vec2 ba=.45*vec2(.587785,.809017)-vec2(0,1);float hh=clamp(dot(t,ba)/dot(ba,ba),0.,.62);float sd=length(t-ba*hh)*sign(t.y*ba.x-t.x*ba.y);g=min(g,smax(sd,abs(p.z)-.17,.06)*.7);d=U(d,vec2(g,8.));}`, alb: "" },
  clock: { cy: 0.1, zm: 1.5, col: ["#ffffff", "#d3281f", "#fff", "#fff", "#fff", "#222", "#fffdf6", "#fff", "#e6a236", "#fff"], fz: 0,
    map: `{float r=length(p.xy);d=U(d,vec2(smax(r-1.1,abs(p.z)-.36,.14),1.));d=U(d,vec2(length(vec2(r-1.02,p.z-.36))-.11,8.));d=U(d,vec2(smax(r-.95,abs(p.z-.3)-.08,.02),6.));
      vec3 b=q-vec3(.66,1.12,0);b.xy*=rot(-.52);float bl=smax(sEl(b,vec3(.42,.34,.42)),-b.y-.02,.04);d=U(d,vec2(bl,8.));d=U(d,vec2(length(b-vec3(0,.38,0))-.075,8.));
      d=U(d,vec2(sCap(q,vec3(.62,-.86,0),vec3(.86,-1.2,.05),.11),8.));d=U(d,vec2(min(sCap(p,vec3(0,1.05,0),vec3(0,1.45,0),.05),sCap(p,vec3(-.13,1.45,0),vec3(.13,1.45,0),.09)),8.));}`, alb: "" },
};
const GLOSS = { egg: .5, dragon: .55, frog: .6, pig: .45, jester: .5, trophy: .8, clock: .75, bomb: .92 };
function source(k) {
  const c = CH[k];
  return HEAD + `vec2 map(vec3 p){vec3 q=vec3(abs(p.x),p.yz);vec2 d=vec2(1e3,0.);${c.map}return d;}
  vec3 alb(vec3 p,vec3 n,float m,out float gl,out float fz){vec3 q=vec3(abs(p.x),p.yz);vec3 c=C[int(m+.5)];gl=${(GLOSS[k] || .22).toFixed(2)};fz=m<3.5||(m>6.5&&m<7.5)?${c.fz.toFixed(2)}:0.;
   if(m>3.5&&m<4.5)gl=.97;if(m>4.5&&m<5.5)gl=.75;if(m>5.5&&m<6.5)gl=.55;if(m>6.5&&m<7.5){fz=.7;gl=.1;c*=.86+.14*step(.5,fract(atan(p.x,p.z)*9.+p.y*4.));}
   ${c.alb}return c;}` + TAIL;
}
async function model(k, size, out, yaw = -.2, q = .88, o = {}) {
  const S = size * 4, G = gpu(S, S), p = program(G.g, source(k));
  await draw(G, p, { R: [S, S], T: o.T || 0, CY: o.cy ?? CH[k].cy, ZM: o.zm ?? CH[k].zm, YAW: yaw, "C[0]": CH[k].col.flatMap((h) => hex(h.length === 4 ? "#" + [...h.slice(1)].map((x) => x + x).join("") : h)) }, 10);
  const c = shrink(G.c, size, size); G.g.getExtension("WEBGL_lose_context")?.loseContext();
  if (!o.quiet) document.body.append(c); c.style.width = "190px";
  return out ? save(c, out, q) : c;
}
