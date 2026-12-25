"use strict";
/* Everything drawn in the game: suits, jokers, avatars, logo, explosion. */
const ART = {
  defs: `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset="1" stop-color="#eeb23c"/></linearGradient>
    <linearGradient id="logoFill" x1="0" y1="0" x2="0" y2="1"><stop offset=".1" stop-color="#fffbe0"/><stop offset=".55" stop-color="#ffd766"/><stop offset="1" stop-color="#f39a1f"/></linearGradient>
    <filter id="rough" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="34" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation=".7"/></filter>
    <radialGradient id="glow"><stop offset="0" stop-color="#fff3a8" stop-opacity=".95"/><stop offset=".45" stop-color="#ff9d2e" stop-opacity=".55"/><stop offset="1" stop-color="#ff6a00" stop-opacity="0"/></radialGradient>
    <symbol id="s0" viewBox="0 0 32 32"><path d="M16 2C18 8 29 13 29 20a6.300 6.300 0 0 1-11 4.200c.3 2.600 1.300 4.300 3 5.800H11c1.700-1.500 2.700-3.200 3-5.800A6.300 6.300 0 0 1 3 20C3 13 14 8 16 2z"/></symbol>
    <symbol id="s1" viewBox="0 0 32 32"><path d="M16 29.500C6 21.500 2 16 2 10.400a7.300 7.300 0 0 1 14-2.900 7.300 7.300 0 0 1 14 2.900c0 5.600-4 11.100-14 19.100z"/></symbol>
    <symbol id="s2" viewBox="0 0 32 32"><path d="M16 2a6.500 6.500 0 0 1 5.500 10A6.500 6.500 0 1 1 18 23.500c.3 2.800 1.200 4.900 3 6.500H11c1.800-1.600 2.700-3.700 3-6.500A6.500 6.500 0 1 1 10.500 12 6.500 6.500 0 0 1 16 2z"/></symbol>
    <symbol id="s3" viewBox="0 0 32 32"><path d="M16 1.500c3 5.200 6.800 10 11.500 14.500C22.800 20.500 19 25.300 16 30.500 13 25.300 9.200 20.500 4.500 16 9.200 11.500 13 6.700 16 1.500z"/></symbol>
    <symbol id="jester" viewBox="0 0 60 70">
      <path d="M12 36C2 32 1 18 9 9c3 8 8 11 13 11C23 11 26 5 32 2c5 5 7 11 6 18 6 0 10-3 13-9 7 9 5 22-4 26z" fill="var(--j1)"/>
      <path d="M22 20c1-9 4-15 10-18 5 5 7 11 6 18l-3 16H20z" fill="var(--j2)"/>
      <circle cx="8" cy="9" r="4" fill="var(--j3)"/><circle cx="32" cy="3.500" r="3.500" fill="var(--j3)"/><circle cx="52" cy="11" r="4" fill="var(--j3)"/>
      <path d="M13 35h34c1 16-6 27-17 27S12 51 13 35z" fill="var(--j4)"/><path d="M11 34q19-7 38 0l-1 6q-18-6-36 0z" fill="var(--j3)"/>
      <circle cx="23" cy="45" r="2.300" fill="#222"/><circle cx="37" cy="45" r="2.300" fill="#222"/><circle cx="30" cy="49.500" r="2.800" fill="var(--j1)"/><path d="M21 52q9 9 18 0" fill="none" stroke="#222" stroke-width="2" stroke-linecap="round"/>
      <path d="M14 58l8 3 8-3 8 3 8-3-6 11H20z" fill="var(--j2)"/></symbol>
  </defs></svg>`,
  suit: (s, cls = "") => `<svg class="pip ${cls}"><use href="#s${s}"/></svg>`,
};

/* Avatars share one face and differ in colour, ears and a few details. */
const CRITTERS = {
  "🥚": { bg: ["#ffe59a", "#f7a93b"], fur: "#ffd84f", face: "#ffe88f", ear: "none", extra: '<path d="M16 50C16 24 32 10 50 10s34 14 34 40l-9-7-8 8-9-8-8 8-8-8-9 8-8-8z" fill="#fffdf6" stroke="#eadfc4" stroke-width="1.500"/>' },
  "🐼": { bg: ["#c9f0d4", "#4fb57c"], fur: "#fff", face: "#fff", ear: "round", ears: "#2b2b33", extra: '<ellipse cx="35" cy="55" rx="10" ry="11.500" fill="#2b2b33" transform="rotate(20 35 55)"/><ellipse cx="65" cy="55" rx="10" ry="11.500" fill="#2b2b33" transform="rotate(-20 65 55)"/>', eye: "#fff" },
  "🦊": { bg: ["#ffe0c2", "#ef8f4e"], fur: "#f27a35", face: "#fff4e6", ear: "point", ears: "#f27a35", inner: "#5b2d1c", cheeks: true },
  "🐯": { bg: ["#cfe5ff", "#5a90e8"], fur: "#ffb03a", face: "#fff6e4", ear: "round", ears: "#ffb03a", inner: "#ffe3b0", extra: '<path d="M44 30h12M46 36h8M19 56l9 2M19 64l9 0M81 56l-9 2M81 64l-9 0" stroke="#4a2a12" stroke-width="4" stroke-linecap="round"/>' },
  "🐰": { bg: ["#ffd9e8", "#f083ad"], fur: "#fff", face: "#fff", ear: "long", ears: "#fff", inner: "#ffb6cf" },
  "🐵": { bg: ["#fff0b5", "#e9b440"], fur: "#8d5a3a", face: "#f8d5ae", ear: "side", ears: "#8d5a3a", inner: "#f8d5ae", mask: true },
  "🐲": { bg: ["#ffd2c8", "#e05a48"], fur: "#3fb58a", face: "#d5f5df", ear: "horn", ears: "#f7cf58", extra: '<path d="M50 20l6 11H44zM39 25l5 8-9 1zM61 25l4 9-9-1z" fill="#f7cf58"/>' },
  "🐱": { bg: ["#e0d6ff", "#8a74e8"], fur: "#6b7385", face: "#eef0f6", ear: "point", ears: "#6b7385", inner: "#ffb6c4", whisk: true },
  "🐶": { bg: ["#cdeffa", "#4aa9cf"], fur: "#e9b87a", face: "#fff3e0", ear: "flop", ears: "#9c6236" },
  "🐸": { bg: ["#fff2ae", "#f0c23c"], fur: "#6cc24f", face: "#e6f7cf", ear: "frog", ears: "#6cc24f" },
  "🦁": { bg: ["#ffd9ad", "#e9783c"], fur: "#ffc658", face: "#fff1d4", ear: "mane", ears: "#b85f22" },
  "🐷": { bg: ["#d6f3e4", "#52b792"], fur: "#ffb3c1", face: "#ffb3c1", ear: "point", ears: "#ff95a9", inner: "#ffd3dc", snout: true },
};
function avatarSvg(id) {
  const c = CRITTERS[id] || CRITTERS["🥚"], e = c.ears, n = c.inner || e;
  const mirror = (s) => s + `<g transform="matrix(-1 0 0 1 100 0)">${s}</g>`;
  const ears = {
    none: "", round: mirror(`<circle cx="24" cy="32" r="13" fill="${e}"/><circle cx="24" cy="32" r="6.500" fill="${n}"/>`),
    point: mirror(`<path d="M17 50L18 15q1-3 4-1l25 20z" fill="${e}"/><path d="M24 40l0-16 13 11z" fill="${n}"/>`),
    long: mirror(`<ellipse cx="35" cy="20" rx="9.500" ry="25" fill="${e}" transform="rotate(-9 35 20)"/><ellipse cx="35" cy="20" rx="4.500" ry="18" fill="${n}" transform="rotate(-9 35 20)"/>`),
    side: mirror(`<circle cx="15" cy="56" r="12" fill="${e}"/><circle cx="16" cy="56" r="7" fill="${n}"/>`),
    horn: mirror(`<path d="M27 34Q15 24 19 8q9 5 17 19z" fill="${e}"/><path d="M19 60L6 50l4 15-5 8 15 0z" fill="#2c8d6a"/>`),
    flop: mirror(`<path d="M28 30C10 28 6 48 11 66c2 8 13 8 14-1z" fill="${e}"/>`), frog: mirror('<circle cx="31" cy="32" r="13" fill="#6cc24f"/>'),
    mane: [...Array(14)].map((_, i) => `<circle cx="${50 + 35 * Math.cos(i * .449)}" cy="${56 + 34 * Math.sin(i * .449)}" r="13" fill="${e}"/>`).join(""),
  }[c.ear];
  const frog = c.ear === "frog", ey = frog ? 31 : 55, ex = frog ? 31 : 36, col = c.eye || "#2a211c";
  const eye = (x) => `${frog ? `<circle cx="${x}" cy="${ey}" r="8.500" fill="#fff"/>` : ""}<ellipse cx="${x}" cy="${ey}" rx="5" ry="6" fill="${col}"/><circle cx="${x + 1.700}" cy="${ey - 2.200}" r="1.900" fill="${c.eye ? "#2b2b33" : "#fff"}"/>`;
  return `<svg class="av" viewBox="0 0 100 100" aria-hidden="true" style="background:linear-gradient(145deg,${c.bg[0]},${c.bg[1]})"><ellipse cx="50" cy="106" rx="37" ry="20" fill="${c.fur}"/><path d="M27 91q23 14 46 0l-4 9H31z" fill="#fff" opacity=".85"/>
    ${ears}<ellipse cx="50" cy="58" rx="35" ry="31" fill="${c.fur}"/>${c.mask ? '<path d="M50 44c-6-9-26-6-25 11 0 5 3 9 5 12h40c2-3 5-7 5-12 1-17-19-20-25-11z" fill="#f8d5ae"/>' : ""}
    ${c.cheeks ? '<path d="M15 60q14-2 24 8l11 9 11-9q10-10 24-8c-2 18-17 29-35 29S17 78 15 60z" fill="#fff4e6"/>' : `<ellipse cx="50" cy="71" rx="17" ry="12" fill="${c.face}"/>`}
    ${c.extra || ""}${eye(ex)}${eye(100 - ex)}<ellipse cx="25" cy="68" rx="5" ry="3.500" fill="#ff7d6b" opacity=".45"/><ellipse cx="75" cy="68" rx="5" ry="3.500" fill="#ff7d6b" opacity=".45"/>
    ${c.snout ? '<ellipse cx="50" cy="67" rx="11" ry="8" fill="#ff8ea3"/><circle cx="46" cy="67" r="2" fill="#a84257"/><circle cx="54" cy="67" r="2" fill="#a84257"/>' : id === "🥚" ? '<path d="M44 64h12l-6 6z" fill="#f28a1f"/>' : frog ? "" : '<path d="M45 63.500q5-2.500 10 0-1 5-5 5t-5-5z" fill="#3a2620"/>'}
    <path d="M43 ${c.snout ? 79 : 73}q7 6 14 0" fill="none" stroke="#3a2620" stroke-width="2.600" stroke-linecap="round"/>
    ${c.whisk ? '<path d="M12 62l14 2M12 71l14-1M88 62l-14 2M88 71l-14-1" stroke="#3e4452" stroke-width="2" stroke-linecap="round"/>' : ""}</svg>`;
}

const logoSvg = () => `<svg class="logo" viewBox="0 0 420 190" role="img" aria-label="Guan Dan 掼蛋">
  <g font-family="'PingFang SC','Hiragino Sans GB','Microsoft YaHei','Noto Sans SC',sans-serif" font-weight="900" text-anchor="middle" transform="skewX(-7) translate(12 0)">
  <text x="210" y="122" font-size="124" stroke="#1d3a9c" stroke-width="22" stroke-linejoin="round" fill="#1d3a9c">掼蛋</text>
  <text x="210" y="122" font-size="124" stroke="#fff" stroke-width="8" stroke-linejoin="round" fill="#fff">掼蛋</text>
  <text x="210" y="122" font-size="124" fill="url(#logoFill)">掼蛋</text>
  <text x="210" y="174" font-size="38" letter-spacing="13" stroke="#1d3a9c" stroke-width="10" stroke-linejoin="round" fill="#1d3a9c">GUAN DAN</text>
  <text x="210" y="174" font-size="38" letter-spacing="13" fill="#fff">GUAN DAN</text></g></svg>`;

const blastSvg = () => {
  const ray = (i) => { const l = 105 + (i * 47) % 70, w = 4 + (i * 5) % 6; return `<path d="M20-${w}L${l} 0 20 ${w}z" fill="${i % 2 ? "#ffe07a" : "#ff8b2b"}" transform="rotate(${i * 20 + (i % 3) * 6})"/>`; };
  const puff = (list, fill) => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`).join("");
  return `<svg viewBox="-180 -130 360 230"><ellipse rx="178" ry="104" fill="url(#glow)"/><g transform="scale(1.05 .66)" opacity=".9">${[...Array(18)].map((_, i) => ray(i)).join("")}</g>
    <ellipse cy="40" rx="128" ry="22" fill="none" stroke="#ffcf5c" stroke-width="4"/><ellipse cy="40" rx="92" ry="15" fill="#fff0b4"/>
    <g filter="url(#rough)">${puff([[-54, 4, 34], [54, 2, 34], [-34, -42, 34], [36, -46, 34], [0, -70, 30], [0, 10, 44]], "#a32a12")}
      ${puff([[-46, 2, 28], [46, 0, 28], [-28, -40, 28], [30, -44, 28], [2, -66, 23], [0, 8, 40]], "#ee5a1b")}
      ${puff([[-36, 0, 20], [38, -4, 19], [-20, -34, 21], [24, -38, 20], [2, -58, 15], [0, 4, 32]], "#ffab2e")}
      ${puff([[-12, -22, 17], [14, -26, 15], [0, 2, 23]], "#fff2b0")}</g></svg>`;
};
document.body.insertAdjacentHTML("afterbegin", ART.defs);
